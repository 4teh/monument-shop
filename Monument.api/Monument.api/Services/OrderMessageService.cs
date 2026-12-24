using Microsoft.AspNetCore.SignalR;
using MongoDB.Driver;
using Monument.Api.Contracts;
using Monument.Api.Data;
using Monument.Api.Infrastructure;
using Monument.Api.Models;
using System.Linq.Expressions;

namespace Monument.Api.Services;

/// <summary>The customer's orders and the conversation about each of them.</summary>
public class OrderMessageService(MongoContext db, IHubContext<DataSyncHub, IDataSyncClient> hub)
{
    // The conversation is stored in the order, and a document has a size limit.
    private const int MaxMessages = 200;

    /// <param name="phoneKey">See <see cref="Order.CustomerPhoneKey"/>.</param>
    public async Task<List<CustomerOrder>> GetOrdersAsync(string phoneKey, CancellationToken cancellationToken)
    {
        var orders = await db.Orders
            .Find(o => o.CustomerPhoneKey == phoneKey)
            .SortByDescending(o => o.Date)
            .ToListAsync(cancellationToken);
        return orders.ConvertAll(CustomerOrder.From);
    }

    public async Task<CustomerOrder?> AddFromCustomerAsync(Guid orderId, string phoneKey, string text) =>
        await AddAsync(o => o.Id == orderId && o.CustomerPhoneKey == phoneKey, MessageAuthor.Customer, text) is { } order
            ? CustomerOrder.From(order)
            : null;

    public async Task<OrderResponse?> AddFromStaffAsync(Guid orderId, string text) =>
        await AddAsync(o => o.Id == orderId, MessageAuthor.Staff, text) is { } order ? OrderResponse.From(order) : null;

    /// <summary>For the counter in the header of the site.</summary>
    public async Task<UnreadReplies> CountUnreadRepliesAsync(string phoneKey, CancellationToken cancellationToken) =>
        new((int)await db.Orders.CountDocumentsAsync(o => o.CustomerPhoneKey == phoneKey && o.HasUnreadReply, cancellationToken: cancellationToken));

    /// <returns>False when there is no such order of the phone.</returns>
    public async Task<bool> MarkReplyAsReadAsync(Guid orderId, string phoneKey, int count)
    {
        var filter = Builders<Order>.Filter.Where(o => o.Id == orderId && o.CustomerPhoneKey == phoneKey);
        await db.Orders.UpdateOneAsync(
            filter & Builders<Order>.Filter.Where(o => o.HasUnreadReply) & Builders<Order>.Filter.Size(o => o.Messages, count),
            Builders<Order>.Update.Set(o => o.HasUnreadReply, false));
        return await db.Orders.Find(filter).AnyAsync();
    }

    public async Task MarkAsReadAsync(Guid orderId, int count)
    {
        var result = await db.Orders.UpdateOneAsync(
            Builders<Order>.Filter.Where(o => o.Id == orderId && o.HasUnreadMessage) & Builders<Order>.Filter.Size(o => o.Messages, count),
            Builders<Order>.Update.Set(o => o.HasUnreadMessage, false));
        if (result.ModifiedCount > 0)
            await hub.Clients.Group(DataSyncHub.Staff).OrdersChanged();
    }

    private async Task<Order?> AddAsync(Expression<Func<Order, bool>> filter, MessageAuthor author, string text)
    {
        var update = Builders<Order>.Update.Push(o => o.Messages, new OrderMessage { Author = author, Text = text.Trim() });
        update = author == MessageAuthor.Customer
            ? update.Set(o => o.HasUnreadMessage, true)
            : update.Set(o => o.HasUnreadReply, true);

        var order = await db.Orders.FindOneAndUpdateAsync<Order>(
            Builders<Order>.Filter.Where(filter) & Builders<Order>.Filter.SizeLt(o => o.Messages, MaxMessages),
            update,
            new() { ReturnDocument = ReturnDocument.After });

        if (order == null)
        {
            if (await db.Orders.Find(filter).AnyAsync())
                throw new BusinessRuleException("У цьому замовленні вже забагато повідомлень. Зателефонуйте, будь ласка");
            return null;
        }

        await hub.Clients.Group(DataSyncHub.Staff).OrdersChanged();
        return order;
    }
}
