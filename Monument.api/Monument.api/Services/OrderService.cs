using Microsoft.AspNetCore.SignalR;
using MongoDB.Driver;
using MongoDB.Driver.Linq;
using Monument.Api.Contracts;
using Monument.Api.Data;
using Monument.Api.Infrastructure;
using Monument.Api.Models;
using System.Security.Cryptography;

namespace Monument.Api.Services;

public class OrderService(MongoContext db, IHubContext<DataSyncHub, IDataSyncClient> hub)
{
    // No look-alike characters (0/O, 1/I): customers dictate the number over the phone.
    private const string NumberAlphabet = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
    private const int NumberLength = 7;
    private const int PhoneKeyLength = 9;

    public Task<List<Order>> GetAllAsync(OrderStatus? status) =>
        db.Orders.Find(o => status == null || o.Status == status).SortByDescending(o => o.Date).ToListAsync();

    public Task<Order?> FindAsync(Guid id) =>
        db.Orders.Find(o => o.Id == id).FirstOrDefaultAsync()!;

    public async Task<Order> CreateAsync(CreateOrderRequest request, string? idempotencyKey)
    {
        if (await FindByKeyAsync(idempotencyKey) is { } existing)
            return existing;

        var needsAddress = request.DeliveryType is DeliveryType.Delivery or DeliveryType.DeliveryWithInstallation;
        if (needsAddress && string.IsNullOrWhiteSpace(request.DeliveryAddress))
            throw new BusinessRuleException("Вкажіть адресу доставки");

        var items = await BuildItemsAsync(request.Items);
        var firstName = items[0].ProductName;

        var order = new Order
        {
            Number = GenerateNumber(),
            IdempotencyKey = idempotencyKey,
            Items = items,
            ProductId = items[0].ProductId,
            ProductName = items.Count == 1 ? firstName : $"{firstName} та ще {items.Count - 1}",
            Quantity = items.Sum(i => i.Quantity),
            TotalPrice = items.Sum(i => i.Price * i.Quantity),
            CustomerName = request.CustomerName.Trim(),
            CustomerPhone = request.CustomerPhone.Trim(),
            CustomerEmail = request.CustomerEmail?.Trim(),
            CustomerComment = request.Comment?.Trim(),
            DeliveryType = request.DeliveryType,
            DeliveryAddress = needsAddress ? request.DeliveryAddress!.Trim() : null,
            PaymentMethod = request.PaymentMethod
        };

        try
        {
            await db.Orders.InsertOneAsync(order);
        }
        catch (MongoWriteException ex) when (ex.WriteError.Category == ServerErrorCategory.DuplicateKey)
        {
            // Two equal requests ran at the same time and the other one was first.
            if (await FindByKeyAsync(idempotencyKey) is { } concurrent)
                return concurrent;
            throw;
        }

        await hub.Clients.All.OrdersChanged();
        return order;
    }

    /// <summary>Finds an order for its customer, who has to know both the number and the phone.</summary>
    public async Task<OrderTracking?> TrackAsync(string number, string phone)
    {
        var normalizedNumber = number.Trim().ToUpperInvariant();
        var order = await db.Orders.Find(o => o.Number == normalizedNumber).FirstOrDefaultAsync();

        if (order == null || !IsSamePhone(order.CustomerPhone, phone))
            return null;

        return new OrderTracking(order.Number, order.Date, order.Status, order.TotalPrice, order.Items);
    }

    public async Task<Order?> UpdateAsync(Guid id, UpdateOrderRequest request)
    {
        var order = await db.Orders.FindOneAndUpdateAsync<Order>(
            o => o.Id == id,
            Builders<Order>.Update
                .Set(o => o.Status, request.Status)
                .Set(o => o.CompletionDate, request.CompletionDate)
                .Set(o => o.Notes, request.Notes),
            new() { ReturnDocument = ReturnDocument.After });

        if (order != null)
            await hub.Clients.All.OrdersChanged();
        return order;
    }

    public async Task<bool> DeleteAsync(Guid id)
    {
        var result = await db.Orders.DeleteOneAsync(o => o.Id == id);
        if (result.DeletedCount == 0)
            return false;

        await hub.Clients.All.OrdersChanged();
        return true;
    }

    public async Task<OrderStatistics> GetStatisticsAsync()
    {
        var groups = await db.Orders.AsQueryable()
            .GroupBy(o => o.Status)
            .Select(g => new { Status = g.Key, Count = g.Count(), Total = g.Sum(o => o.TotalPrice) })
            .ToListAsync();

        int CountOf(OrderStatus status) => groups.Find(g => g.Status == status)?.Count ?? 0;

        return new OrderStatistics(
            TotalOrders: groups.Sum(g => g.Count),
            PendingOrders: CountOf(OrderStatus.Pending),
            InProgressOrders: CountOf(OrderStatus.InProgress),
            CompletedOrders: CountOf(OrderStatus.Completed),
            CancelledOrders: CountOf(OrderStatus.Cancelled),
            TotalRevenue: groups.Find(g => g.Status == OrderStatus.Completed)?.Total ?? 0);
    }

    // Names and prices come from the catalog, never from the client.
    private async Task<List<OrderItem>> BuildItemsAsync(List<CreateOrderItem> requested)
    {
        var quantities = requested
            .GroupBy(i => i.ProductId)
            .ToDictionary(g => g.Key, g => g.Sum(i => i.Quantity));

        var products = await db.Products.Find(p => quantities.Keys.Contains(p.Id)).ToListAsync();
        if (products.Count != quantities.Count)
            throw new BusinessRuleException("Деяких товарів уже немає в каталозі. Оновіть кошик");

        return products
            .Select(p => new OrderItem
            {
                ProductId = p.Id,
                ProductName = p.Name,
                Price = p.Price,
                Quantity = quantities[p.Id]
            })
            .ToList();
    }

    private async Task<Order?> FindByKeyAsync(string? idempotencyKey) =>
        string.IsNullOrEmpty(idempotencyKey)
            ? null
            : await db.Orders.Find(o => o.IdempotencyKey == idempotencyKey).FirstOrDefaultAsync();

    private static string GenerateNumber() =>
        "GS-" + RandomNumberGenerator.GetString(NumberAlphabet, NumberLength);

    private static bool IsSamePhone(string first, string second)
    {
        var key = PhoneKey(first);
        return key.Length == PhoneKeyLength && key == PhoneKey(second);
    }

    // The last 9 digits: "+380 50 111 22 33" and "0501112233" are the same number.
    private static string PhoneKey(string phone)
    {
        var digits = string.Concat(phone.Where(char.IsAsciiDigit));
        return digits.Length > PhoneKeyLength ? digits[^PhoneKeyLength..] : digits;
    }
}
