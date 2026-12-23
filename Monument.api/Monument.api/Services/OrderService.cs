using Microsoft.AspNetCore.SignalR;
using MongoDB.Driver;
using MongoDB.Driver.Linq;
using Monument.Api.Contracts;
using Monument.Api.Data;
using Monument.Api.Infrastructure;
using Monument.Api.Models;
using System.Security.Cryptography;
using System.Text.Json;

namespace Monument.Api.Services;

public class OrderService(MongoContext db, IHubContext<DataSyncHub, IDataSyncClient> hub, ILogger<OrderService> logger)
{
    // No look-alike characters (0/O, 1/I): customers dictate the number over the phone.
    private const string NumberAlphabet = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
    private const int NumberLength = 7;
    private const int PhoneKeyLength = 9;

    private static readonly OrderStatus[] OpenStatuses = [OrderStatus.Pending, OrderStatus.InProgress];

    public Task<PagedResponse<OrderResponse>> GetPageAsync(OrderQuery query, CancellationToken cancellationToken)
    {
        var filter = Builders<Order>.Filter.Empty;
        if (query.Status is { } status)
            filter &= Builders<Order>.Filter.Eq(o => o.Status, status);
        if (!string.IsNullOrWhiteSpace(query.Search))
            filter &= MongoContext.Contains<Order>(o => o.Number, query.Search)
                | MongoContext.Contains<Order>(o => o.CustomerName, query.Search)
                | MongoContext.Contains<Order>(o => o.CustomerPhone, query.Search);

        return db.Orders
            .Find(filter)
            .SortByDescending(o => o.Date).ThenBy(o => o.Id)
            .ToPageAsync(query, OrderResponse.From, cancellationToken);
    }

    /// <summary>Orders in work that have a deadline, the nearest first.</summary>
    public async Task<List<OrderResponse>> GetPlannedAsync(CancellationToken cancellationToken)
    {
        var orders = await db.Orders
            .Find(o => o.CompletionDate != null && OpenStatuses.Contains(o.Status))
            .SortBy(o => o.CompletionDate)
            .ToListAsync(cancellationToken);
        return orders.ConvertAll(OrderResponse.From);
    }

    public async Task<OrderResponse?> FindAsync(Guid id, CancellationToken cancellationToken)
    {
        var order = await db.Orders.Find(o => o.Id == id).FirstOrDefaultAsync(cancellationToken);
        return order == null ? null : OrderResponse.From(order);
    }

    public async Task<OrderTracking> CreateAsync(CreateOrderRequest request, string? idempotencyKey)
    {
        // Without the total: a retry after a price change must still find the order that was already created.
        var content = JsonSerializer.SerializeToUtf8Bytes(request with { ExpectedTotal = null });
        var requestHash = Convert.ToHexString(SHA256.HashData(content));
        if (await FindByKeyAsync(idempotencyKey, requestHash) is { } existing)
            return OrderTracking.From(existing);

        var needsAddress = request.DeliveryType is DeliveryType.Delivery or DeliveryType.DeliveryWithInstallation;
        if (needsAddress && string.IsNullOrWhiteSpace(request.DeliveryAddress))
            throw new BusinessRuleException("Вкажіть адресу доставки");

        var items = await BuildItemsAsync(request.Items);
        var totalPrice = items.Sum(i => i.Price * i.Quantity);
        if (request.ExpectedTotal is { } expected && expected != totalPrice)
            throw new BusinessRuleException("Ціни в каталозі змінилися. Перевірте нову суму й підтвердьте замовлення ще раз");

        var firstName = items[0].ProductName;

        var order = new Order
        {
            Number = GenerateNumber(),
            IdempotencyKey = idempotencyKey,
            RequestHash = requestHash,
            Items = items,
            ProductName = items.Count == 1 ? firstName : $"{firstName} та ще {items.Count - 1}",
            Quantity = items.Sum(i => i.Quantity),
            TotalPrice = totalPrice,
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
            if (await FindByKeyAsync(idempotencyKey, requestHash) is { } concurrent)
                return OrderTracking.From(concurrent);
            throw;
        }

        logger.LogInformation("Order {Number} created: {ItemCount} products, {TotalPrice} UAH", order.Number, items.Count, order.TotalPrice);
        await hub.Clients.Group(DataSyncHub.Staff).OrdersChanged();
        return OrderTracking.From(order);
    }

    /// <summary>Finds an order for its customer, who has to know both the number and the phone.</summary>
    public async Task<OrderTracking?> TrackAsync(string number, string phone, CancellationToken cancellationToken)
    {
        var normalizedNumber = number.Trim().ToUpperInvariant();
        var order = await db.Orders.Find(o => o.Number == normalizedNumber).FirstOrDefaultAsync(cancellationToken);

        return order != null && IsSamePhone(order.CustomerPhone, phone) ? OrderTracking.From(order) : null;
    }

    /// <summary>A completed or cancelled order is closed: its status is final, the notes and the deadline are not.</summary>
    public async Task<OrderResponse?> UpdateAsync(Guid id, UpdateOrderRequest request)
    {
        // The rule is a part of the filter, so two employees cannot get around it at the same time.
        var order = await db.Orders.FindOneAndUpdateAsync<Order>(
            o => o.Id == id && (o.Status == request.Status || OpenStatuses.Contains(o.Status)),
            Builders<Order>.Update
                .Set(o => o.Status, request.Status!.Value)
                .Set(o => o.CompletionDate, request.CompletionDate)
                .Set(o => o.Notes, request.Notes),
            new() { ReturnDocument = ReturnDocument.After });

        if (order == null)
        {
            if (await db.Orders.Find(o => o.Id == id).AnyAsync())
                throw new BusinessRuleException("Замовлення вже закрите, його статус не можна змінити");
            return null;
        }

        logger.LogInformation("Order {Number} updated, status {Status}", order.Number, order.Status);
        await hub.Clients.Group(DataSyncHub.Staff).OrdersChanged();
        return OrderResponse.From(order);
    }

    public async Task<bool> DeleteAsync(Guid id)
    {
        var result = await db.Orders.DeleteOneAsync(o => o.Id == id);
        if (result.DeletedCount == 0)
            return false;

        logger.LogInformation("Order {Id} deleted", id);
        await hub.Clients.Group(DataSyncHub.Staff).OrdersChanged();
        return true;
    }

    public async Task<OrderStatistics> GetStatisticsAsync(CancellationToken cancellationToken)
    {
        var groups = await db.Orders.AsQueryable()
            .GroupBy(o => o.Status)
            .Select(g => new { Status = g.Key, Count = g.Count(), Total = g.Sum(o => o.TotalPrice) })
            .ToListAsync(cancellationToken);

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

        // In the order of the cart, not of the database.
        return quantities
            .Join(products, line => line.Key, p => p.Id, (line, p) => new OrderItem
            {
                ProductId = p.Id,
                ProductName = p.Name,
                Price = p.Price,
                Quantity = line.Value
            })
            .ToList();
    }

    private async Task<Order?> FindByKeyAsync(string? idempotencyKey, string requestHash)
    {
        if (string.IsNullOrEmpty(idempotencyKey))
            return null;

        var order = await db.Orders.Find(o => o.IdempotencyKey == idempotencyKey).FirstOrDefaultAsync();
        if (order != null && order.RequestHash != requestHash)
            throw new BusinessRuleException("Цей ключ уже використано для іншого замовлення");
        return order;
    }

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
