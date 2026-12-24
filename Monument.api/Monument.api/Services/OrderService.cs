using Microsoft.AspNetCore.SignalR;
using MongoDB.Driver;
using MongoDB.Driver.Linq;
using Monument.Api.Contracts;
using Monument.Api.Data;
using Monument.Api.Infrastructure;
using Monument.Api.Models;
using Monument.Api.Services.Payments;
using System.Security.Cryptography;
using System.Text.Json;

namespace Monument.Api.Services;

public class OrderService(
    MongoContext db,
    PaymentService payments,
    ImageService images,
    IHubContext<DataSyncHub, IDataSyncClient> hub,
    ILogger<OrderService> logger)
{
    // No look-alike characters (0/O, 1/I): customers dictate the number over the phone.
    private const string NumberAlphabet = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
    private const int NumberLength = 7;

    private const int StatisticsDays = 30;
    private static readonly TimeZoneInfo Ukraine = TimeZoneInfo.FindSystemTimeZoneById("Europe/Kyiv");

    public Task<PagedResponse<OrderResponse>> GetPageAsync(OrderQuery query, CancellationToken cancellationToken)
    {
        var filter = Builders<Order>.Filter.Empty;
        if (query.Status is { } status)
            filter &= Builders<Order>.Filter.Eq(o => o.Status, status);
        if (query.OnlyUnread)
            filter &= Builders<Order>.Filter.Where(o => o.HasUnreadMessage);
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
            .Find(o => o.CompletionDate != null && Order.OpenStatuses.Contains(o.Status))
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

        if (request.PaymentMethod is { } method && !payments.GetMethods().Contains(method))
            throw new BusinessRuleException("Онлайн-оплата зараз недоступна. Оберіть інший спосіб");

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
            CustomerPhoneKey = PhoneNumber.Normalize(request.CustomerPhone),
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

    /// <summary>A completed or cancelled order is closed: its status is final, the notes and the deadline are not.</summary>
    public async Task<OrderResponse?> UpdateAsync(Guid id, UpdateOrderRequest request)
    {
        // The days of the stages passed before are kept. Two employees saving at the same moment is unlikely,
        // and the later save would only move a day.
        var passed = await db.Orders.Find(o => o.Id == id).Project(o => o.Stages).FirstOrDefaultAsync() ?? [];

        // The rule is a part of the filter, so two employees cannot get around it at the same time.
        var order = await db.Orders.FindOneAndUpdateAsync<Order>(
            o => o.Id == id && (o.Status == request.Status || Order.OpenStatuses.Contains(o.Status)),
            Builders<Order>.Update
                .Set(o => o.Status, request.Status!.Value)
                .Set(o => o.CompletionDate, request.CompletionDate)
                .Set(o => o.Stages, StageMark.UpTo(request.Stage, passed, DateTime.UtcNow))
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
        var result = await db.Orders.DeleteOneAsync(o => o.Id == id && !o.Payments.Any(p => p.Status == PaymentStatus.Paid));
        if (result.DeletedCount == 0)
        {
            if (await db.Orders.Find(o => o.Id == id).AnyAsync())
                throw new BusinessRuleException("Оплачене замовлення не можна видалити");
            return false;
        }

        await images.DeleteOrderFilesAsync(id);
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
            TotalRevenue: groups.Find(g => g.Status == OrderStatus.Completed)?.Total ?? 0,
            PaidOnline: await GetPaidOnlineAsync(cancellationToken),
            UnreadOrders: (int)await db.Orders.CountDocumentsAsync(o => o.HasUnreadMessage, cancellationToken: cancellationToken),
            LastDays: await GetLastDaysAsync(cancellationToken));
    }

    // Without cancelled orders: their money has to be returned.
    private Task<decimal> GetPaidOnlineAsync(CancellationToken cancellationToken) =>
        db.Orders.AsQueryable()
            .Where(o => o.Status != OrderStatus.Cancelled)
            .SelectMany(o => o.Payments)
            .Where(p => p.Status == PaymentStatus.Paid)
            .SumAsync(p => p.Amount, cancellationToken);

    private async Task<List<DailyOrders>> GetLastDaysAsync(CancellationToken cancellationToken)
    {
        static DateOnly DayOf(DateTime utc) => DateOnly.FromDateTime(TimeZoneInfo.ConvertTimeFromUtc(utc, Ukraine));

        var now = DateTime.UtcNow;
        var firstDay = DayOf(now).AddDays(1 - StatisticsDays);
        // A bit before the first day starts. Orders older than that day are left out below.
        var from = now.AddDays(-StatisticsDays);
        var orders = await db.Orders
            .Find(o => o.Date >= from && o.Status != OrderStatus.Cancelled)
            .Project(o => new { o.Date, o.TotalPrice })
            .ToListAsync(cancellationToken);

        var days = orders.ToLookup(o => DayOf(o.Date), o => o.TotalPrice);
        return Enumerable.Range(0, StatisticsDays)
            .Select(firstDay.AddDays)
            .Select(day => new DailyOrders(day, days[day].Count(), days[day].Sum()))
            .ToList();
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
}
