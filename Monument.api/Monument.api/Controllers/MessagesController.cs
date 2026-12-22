using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.SignalR;
using MongoDB.Driver;
using Monument.api.Hubs;
using Monument.api.Models;
using Monument.api.Services;

namespace Monument.Api.Controllers;

/// <summary>
/// Контролер для роботи з повідомленнями з контактної форми
/// </summary>
[ApiController]
[Route("api/[controller]")]
public class MessagesController : ControllerBase
{
    private readonly MongoDbService _mongoDb;
    private readonly IHubContext<DataSyncHub> _hubContext;
    private readonly ILogger<MessagesController> _logger;

    public MessagesController(
        MongoDbService mongoDb,
        IHubContext<DataSyncHub> hubContext,
        ILogger<MessagesController> logger)
    {
        _mongoDb = mongoDb;
        _hubContext = hubContext;
        _logger = logger;
    }

    /// <summary>
    /// Отримати всі повідомлення (тільки для адміністраторів)
    /// </summary>
    [Authorize]
    [HttpGet]
    public async Task<ActionResult<List<ContactMessage>>> GetAll(
        [FromQuery] bool? isRead = null,
        [FromQuery] DateTime? startDate = null,
        [FromQuery] DateTime? endDate = null)
    {
        var filterBuilder = Builders<ContactMessage>.Filter;
        var filters = new List<FilterDefinition<ContactMessage>>();

        // Фільтрація по статусу прочитання
        if (isRead.HasValue)
            filters.Add(filterBuilder.Eq(m => m.IsRead, isRead.Value));

        // Фільтрація по датах
        if (startDate.HasValue)
            filters.Add(filterBuilder.Gte(m => m.CreatedAt, startDate.Value));

        if (endDate.HasValue)
            filters.Add(filterBuilder.Lte(m => m.CreatedAt, endDate.Value));

        var filter = filters.Any()
            ? filterBuilder.And(filters)
            : FilterDefinition<ContactMessage>.Empty;

        var messages = await _mongoDb.ContactMessages
            .Find(filter)
            .SortByDescending(m => m.CreatedAt)
            .ToListAsync();

        return Ok(messages);
    }

    /// <summary>
    /// Отримати повідомлення за ID (тільки для адміністраторів)
    /// </summary>
    [Authorize]
    [HttpGet("{id}")]
    public async Task<ActionResult<ContactMessage>> GetById(Guid id)
    {
        var message = await _mongoDb.ContactMessages
            .Find(m => m.Id == id)
            .FirstOrDefaultAsync();

        if (message == null)
            return NotFound();

        return Ok(message);
    }

    /// <summary>
    /// Відправити нове повідомлення з контактної форми (публічний ендпоінт)
    /// </summary>
    [HttpPost]
    public async Task<ActionResult<ContactMessage>> Create([FromBody] ContactMessageRequest request)
    {
        // Валідація
        if (string.IsNullOrWhiteSpace(request.Name))
            return BadRequest(new { message = "Вкажіть ваше ім'я" });

        if (string.IsNullOrWhiteSpace(request.Email) && string.IsNullOrWhiteSpace(request.Phone))
            return BadRequest(new { message = "Вкажіть email або телефон" });

        if (string.IsNullOrWhiteSpace(request.Message))
            return BadRequest(new { message = "Введіть текст повідомлення" });

        // Базова валідація email (якщо надано)
        if (!string.IsNullOrWhiteSpace(request.Email) && !IsValidEmail(request.Email))
            return BadRequest(new { message = "Некоректний формат email" });

        // Створення повідомлення
        var message = new ContactMessage
        {
            Name = request.Name.Trim(),
            Email = request.Email?.Trim() ?? string.Empty,
            Phone = request.Phone?.Trim() ?? string.Empty,
            Message = request.Message.Trim(),
            CreatedAt = DateTime.UtcNow,
            IsRead = false
        };

        await _mongoDb.ContactMessages.InsertOneAsync(message);

        _logger.LogInformation(
            "New contact message received from {Name} ({Email})",
            message.Name,
            message.Email
        );

        // Сповіщення через SignalR (для адмінів)
        await _hubContext.Clients.All.SendAsync("NewContactMessage", message.Id.ToString());

        // TODO: Тут можна додати відправку email адміністратору
        // await _emailService.SendNewContactMessageNotification(message);

        return Ok(new
        {
            success = true,
            message = "Ваше повідомлення успішно відправлено. Ми зв'яжемося з вами найближчим часом.",
            id = message.Id
        });
    }

    /// <summary>
    /// Позначити повідомлення як прочитане/непрочитане
    /// </summary>
    [Authorize]
    [HttpPatch("{id}/read")]
    public async Task<ActionResult> MarkAsRead(Guid id, [FromBody] MarkAsReadRequest request)
    {
        var update = Builders<ContactMessage>.Update
            .Set(m => m.IsRead, request.IsRead);

        var result = await _mongoDb.ContactMessages.UpdateOneAsync(
            m => m.Id == id,
            update
        );

        if (result.MatchedCount == 0)
            return NotFound();

        _logger.LogInformation("Message {MessageId} marked as {Status}", id, request.IsRead ? "read" : "unread");

        // Сповіщення через SignalR
        await _hubContext.Clients.All.SendAsync("MessageStatusChanged", id.ToString(), "read_status_changed");

        return Ok(new { isRead = request.IsRead });
    }

    /// <summary>
    /// Додати нотатки до повідомлення
    /// </summary>
    [Authorize]
    [HttpPatch("{id}/notes")]
    public async Task<ActionResult> UpdateNotes(Guid id, [FromBody] UpdateNotesRequest request)
    {
        var update = Builders<ContactMessage>.Update
            .Set(m => m.Notes, request.Notes);

        var result = await _mongoDb.ContactMessages.UpdateOneAsync(
            m => m.Id == id,
            update
        );

        if (result.MatchedCount == 0)
            return NotFound();

        _logger.LogInformation("Notes updated for message {MessageId}", id);

        // Сповіщення через SignalR
        await _hubContext.Clients.All.SendAsync("MessageStatusChanged", id.ToString(), "notes_updated");

        return Ok(new { notes = request.Notes });
    }

    /// <summary>
    /// Позначити що на повідомлення відповіли
    /// </summary>
    [Authorize]
    [HttpPatch("{id}/replied")]
    public async Task<ActionResult> MarkAsReplied(Guid id)
    {
        var update = Builders<ContactMessage>.Update
            .Set(m => m.RepliedAt, DateTime.UtcNow)
            .Set(m => m.IsRead, true);

        var result = await _mongoDb.ContactMessages.UpdateOneAsync(
            m => m.Id == id,
            update
        );

        if (result.MatchedCount == 0)
            return NotFound();

        _logger.LogInformation("Message {MessageId} marked as replied", id);

        // Сповіщення через SignalR
        await _hubContext.Clients.All.SendAsync("MessageStatusChanged", id.ToString(), "replied");

        return Ok(new { repliedAt = DateTime.UtcNow });
    }

    /// <summary>
    /// Видалити повідомлення (тільки для адміністраторів)
    /// </summary>
    [Authorize(Roles = "Admin")]
    [HttpDelete("{id}")]
    public async Task<ActionResult> Delete(Guid id)
    {
        var result = await _mongoDb.ContactMessages.DeleteOneAsync(m => m.Id == id);

        if (result.DeletedCount == 0)
            return NotFound();

        _logger.LogInformation("Message {MessageId} deleted", id);

        // Сповіщення через SignalR
        await _hubContext.Clients.All.SendAsync("MessageStatusChanged", id.ToString(), "deleted");

        return NoContent();
    }

    /// <summary>
    /// Отримати статистику по повідомленням
    /// </summary>
    [Authorize]
    [HttpGet("statistics")]
    public async Task<ActionResult<MessageStatistics>> GetStatistics(
        [FromQuery] DateTime? startDate = null,
        [FromQuery] DateTime? endDate = null)
    {
        var filterBuilder = Builders<ContactMessage>.Filter;
        var filters = new List<FilterDefinition<ContactMessage>>();

        if (startDate.HasValue)
            filters.Add(filterBuilder.Gte(m => m.CreatedAt, startDate.Value));

        if (endDate.HasValue)
            filters.Add(filterBuilder.Lte(m => m.CreatedAt, endDate.Value));

        var filter = filters.Any()
            ? filterBuilder.And(filters)
            : FilterDefinition<ContactMessage>.Empty;

        var messages = await _mongoDb.ContactMessages.Find(filter).ToListAsync();

        var statistics = new MessageStatistics
        {
            TotalMessages = messages.Count,
            UnreadMessages = messages.Count(m => !m.IsRead),
            ReadMessages = messages.Count(m => m.IsRead),
            RepliedMessages = messages.Count(m => m.RepliedAt.HasValue),
            UnrepliedMessages = messages.Count(m => !m.RepliedAt.HasValue)
        };

        return Ok(statistics);
    }

    /// <summary>
    /// Проста валідація email
    /// </summary>
    private bool IsValidEmail(string email)
    {
        try
        {
            var addr = new System.Net.Mail.MailAddress(email);
            return addr.Address == email;
        }
        catch
        {
            return false;
        }
    }
}

// ============================================================================
// DTOs (Data Transfer Objects)
// ============================================================================

public class ContactMessageRequest
{
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
}

public class MarkAsReadRequest
{
    public bool IsRead { get; set; }
}

public class UpdateNotesRequest
{
    public string? Notes { get; set; }
}

public class MessageStatistics
{
    public int TotalMessages { get; set; }
    public int UnreadMessages { get; set; }
    public int ReadMessages { get; set; }
    public int RepliedMessages { get; set; }
    public int UnrepliedMessages { get; set; }
}