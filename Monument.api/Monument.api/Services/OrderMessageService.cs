using Microsoft.AspNetCore.SignalR;
using MongoDB.Driver;
using MongoDB.Driver.Linq;
using Monument.Api.Contracts;
using Monument.Api.Data;
using Monument.Api.Infrastructure;
using Monument.Api.Models;
using System.Linq.Expressions;

namespace Monument.Api.Services;

/// <summary>The customer's orders and the conversation about each of them.</summary>
public class OrderMessageService(MongoContext db, ImageService images, IHubContext<DataSyncHub, IDataSyncClient> hub)
{
    // The conversation is stored in the order, and a document has a size limit.
    private const int MaxMessages = 200;

    public const int MaxFilesPerMessage = 5;

    // The free database is small, and a conversation does not need more pictures.
    private const int MaxFilesPerOrder = 50;

    /// <param name="phoneKey">See <see cref="Order.CustomerPhoneKey"/>.</param>
    public async Task<List<CustomerOrder>> GetOrdersAsync(string phoneKey, CancellationToken cancellationToken)
    {
        var orders = await db.Orders
            .Find(o => o.CustomerPhoneKey == phoneKey)
            .SortByDescending(o => o.Date)
            .ToListAsync(cancellationToken);
        return orders.ConvertAll(CustomerOrder.From);
    }

    /// <summary>For the counter in the header of the site.</summary>
    public async Task<UnreadReplies> CountUnreadRepliesAsync(string phoneKey, CancellationToken cancellationToken) =>
        new((int)await db.Orders.CountDocumentsAsync(o => o.CustomerPhoneKey == phoneKey && o.HasUnreadReply, cancellationToken: cancellationToken));

    /// <returns>False when there is no such order of the phone.</returns>
    public async Task<bool> MarkReplyAsReadAsync(Guid orderId, string phoneKey, int count)
    {
        var filter = Builders<Order>.Filter.Where(OfCustomer(orderId, phoneKey));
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

    public async Task<CustomerOrder?> AddFromCustomerAsync(Guid orderId, string phoneKey, string? text, IReadOnlyList<ImageFile>? files = null) =>
        await AddAsync(OfCustomer(orderId, phoneKey), orderId, new OrderMessage { Author = MessageAuthor.Customer, Text = text?.Trim() ?? string.Empty }, files) is { } order
            ? CustomerOrder.From(order)
            : null;

    public async Task<OrderResponse?> AddFromStaffAsync(Guid orderId, string? text, IReadOnlyList<ImageFile>? files = null, bool asksApproval = false) =>
        await AddAsync(o => o.Id == orderId, orderId, new OrderMessage { Author = MessageAuthor.Staff, Text = text?.Trim() ?? string.Empty, AsksApproval = asksApproval }, files) is { } order
            ? OrderResponse.From(order)
            : null;

    public async Task<ImageDocument?> FindCustomerFileAsync(Guid orderId, string phoneKey, Guid fileId, CancellationToken cancellationToken) =>
        await db.Orders.Find(OfCustomer(orderId, phoneKey)).AnyAsync(cancellationToken)
            ? await images.FindOrderFileAsync(orderId, fileId, cancellationToken)
            : null;

    /// <summary>The customer approves a sketch. The first approval also marks the first stage, if the staff have not yet.</summary>
    public async Task<CustomerOrder?> ApproveAsync(Guid orderId, string phoneKey, Guid messageId)
    {
        var now = DateTime.UtcNow;
        var order = await db.Orders.FindOneAndUpdateAsync(
            Builders<Order>.Filter.Where(OfCustomer(orderId, phoneKey))
                & Builders<Order>.Filter.ElemMatch(o => o.Messages, m => m.Id == messageId && m.AsksApproval && m.ApprovedAt == null),
            Builders<Order>.Update
                .Set(o => o.Messages.FirstMatchingElement().ApprovedAt, now)
                .Set(o => o.HasUnreadMessage, true),
            new FindOneAndUpdateOptions<Order> { ReturnDocument = ReturnDocument.After });

        if (order == null)
        {
            if (await db.Orders.Find(OfCustomer(orderId, phoneKey)).AnyAsync())
                throw new BusinessRuleException("Цей ескіз уже погоджено або його не треба погоджувати");
            return null;
        }

        if (order.Stages.Count == 0)
        {
            order = await db.Orders.FindOneAndUpdateAsync(
                Builders<Order>.Filter.Where(o => o.Id == orderId) & Builders<Order>.Filter.Size(o => o.Stages, 0),
                Builders<Order>.Update.Push(o => o.Stages, new StageMark { Stage = ProductionStage.SketchApproved, At = now }),
                new FindOneAndUpdateOptions<Order> { ReturnDocument = ReturnDocument.After }) ?? order;
        }

        await hub.Clients.Group(DataSyncHub.Staff).OrdersChanged();
        return CustomerOrder.From(order);
    }

    private static Expression<Func<Order, bool>> OfCustomer(Guid orderId, string phoneKey) =>
        o => o.Id == orderId && o.CustomerPhoneKey == phoneKey;

    private async Task<Order?> AddAsync(Expression<Func<Order, bool>> filter, Guid orderId, OrderMessage message, IReadOnlyList<ImageFile>? files)
    {
        files ??= [];
        if (string.IsNullOrWhiteSpace(message.Text) && files.Count == 0)
            throw new BusinessRuleException("Напишіть повідомлення або додайте фото");
        if (files.Count > MaxFilesPerMessage)
            throw new BusinessRuleException($"До одного повідомлення можна додати до {MaxFilesPerMessage} фото");

        if (files.Count > 0)
        {
            // Files are saved only for an order the sender may write to.
            if (!await db.Orders.Find(filter).AnyAsync())
                return null;
            if (await images.CountOrderFilesAsync(orderId) + files.Count > MaxFilesPerOrder)
                throw new BusinessRuleException("У цьому замовленні вже забагато фото. Зателефонуйте, будь ласка");

            var (saved, error) = await images.SaveOrderFilesAsync(orderId, files);
            if (error != null)
                throw new BusinessRuleException(error);
            message.Files = saved;
        }

        var update = Builders<Order>.Update.Push(o => o.Messages, message);
        update = message.Author == MessageAuthor.Customer
            ? update.Set(o => o.HasUnreadMessage, true)
            : update.Set(o => o.HasUnreadReply, true);

        var order = await db.Orders.FindOneAndUpdateAsync<Order>(
            Builders<Order>.Filter.Where(filter) & Builders<Order>.Filter.SizeLt(o => o.Messages, MaxMessages),
            update,
            new() { ReturnDocument = ReturnDocument.After });

        if (order == null)
        {
            if (message.Files.Count > 0)
                await images.DeleteOrderFilesAsync(orderId, message.Files.Select(f => f.Id));
            if (await db.Orders.Find(filter).AnyAsync())
                throw new BusinessRuleException("У цьому замовленні вже забагато повідомлень. Зателефонуйте, будь ласка");
            return null;
        }

        await hub.Clients.Group(DataSyncHub.Staff).OrdersChanged();
        return order;
    }
}
