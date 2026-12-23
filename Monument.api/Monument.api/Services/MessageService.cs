using Microsoft.AspNetCore.SignalR;
using MongoDB.Driver;
using Monument.Api.Contracts;
using Monument.Api.Data;
using Monument.Api.Infrastructure;
using Monument.Api.Models;

namespace Monument.Api.Services;

public class MessageService(MongoContext db, IHubContext<DataSyncHub, IDataSyncClient> hub)
{
    private static readonly UpdateDefinitionBuilder<ContactMessage> Update = Builders<ContactMessage>.Update;

    public Task<PagedResponse<MessageResponse>> GetPageAsync(PageQuery query, CancellationToken cancellationToken) =>
        db.ContactMessages
            .Find(FilterDefinition<ContactMessage>.Empty)
            .SortByDescending(m => m.CreatedAt).ThenBy(m => m.Id)
            .ToPageAsync(query, MessageResponse.From, cancellationToken);

    public async Task CreateAsync(CreateMessageRequest request)
    {
        await db.ContactMessages.InsertOneAsync(new ContactMessage
        {
            Name = request.Name.Trim(),
            Email = request.Email?.Trim() ?? string.Empty,
            Phone = request.Phone?.Trim() ?? string.Empty,
            Message = request.Message.Trim()
        });
        await hub.Clients.Group(DataSyncHub.Staff).MessagesChanged();
    }

    public Task<bool> MarkAsReadAsync(Guid id, bool isRead) =>
        UpdateAsync(id, Update.Set(m => m.IsRead, isRead));

    public Task<bool> UpdateNotesAsync(Guid id, string? notes) =>
        UpdateAsync(id, Update.Set(m => m.Notes, notes));

    public Task<bool> MarkAsRepliedAsync(Guid id) =>
        UpdateAsync(id, Update.Set(m => m.RepliedAt, DateTime.UtcNow).Set(m => m.IsRead, true));

    public async Task<bool> DeleteAsync(Guid id)
    {
        var result = await db.ContactMessages.DeleteOneAsync(m => m.Id == id);
        if (result.DeletedCount == 0)
            return false;

        await hub.Clients.Group(DataSyncHub.Staff).MessagesChanged();
        return true;
    }

    public async Task<MessageStatistics> GetStatisticsAsync(CancellationToken cancellationToken)
    {
        var total = await db.ContactMessages.CountDocumentsAsync(FilterDefinition<ContactMessage>.Empty, cancellationToken: cancellationToken);
        var unread = await db.ContactMessages.CountDocumentsAsync(m => !m.IsRead, cancellationToken: cancellationToken);
        var replied = await db.ContactMessages.CountDocumentsAsync(m => m.RepliedAt != null, cancellationToken: cancellationToken);

        return new MessageStatistics((int)total, (int)unread, (int)replied, (int)(total - replied));
    }

    private async Task<bool> UpdateAsync(Guid id, UpdateDefinition<ContactMessage> update)
    {
        var result = await db.ContactMessages.UpdateOneAsync(m => m.Id == id, update);
        if (result.MatchedCount == 0)
            return false;

        await hub.Clients.Group(DataSyncHub.Staff).MessagesChanged();
        return true;
    }
}
