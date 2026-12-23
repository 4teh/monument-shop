using Monument.Api.Models;
using System.ComponentModel.DataAnnotations;

namespace Monument.Api.Contracts;

public class CreateMessageRequest : IValidatableObject
{
    [Required, StringLength(100)]
    public string Name { get; set; } = string.Empty;

    [StringLength(200)]
    public string? Email { get; set; }

    [StringLength(30)]
    public string? Phone { get; set; }

    [Required, StringLength(5000)]
    public string Message { get; set; } = string.Empty;

    public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
    {
        if (string.IsNullOrWhiteSpace(Email) && string.IsNullOrWhiteSpace(Phone))
            yield return new ValidationResult("Вкажіть email або телефон", [nameof(Email), nameof(Phone)]);

        if (!string.IsNullOrWhiteSpace(Email) && !new EmailAddressAttribute().IsValid(Email))
            yield return new ValidationResult("Некоректний формат email", [nameof(Email)]);
    }
}

public record MessageResponse(
    Guid Id,
    string Name,
    string Email,
    string Phone,
    string Message,
    DateTime CreatedAt,
    bool IsRead,
    DateTime? RepliedAt,
    string? Notes)
{
    public static MessageResponse From(ContactMessage message) => new(
        message.Id, message.Name, message.Email, message.Phone, message.Message, message.CreatedAt,
        message.IsRead, message.RepliedAt, message.Notes);
}

public record MarkAsReadRequest([Required] bool? IsRead);

public record UpdateNotesRequest([StringLength(2000)] string? Notes);

public record MessageStatistics(int TotalMessages, int UnreadMessages, int RepliedMessages, int UnrepliedMessages);
