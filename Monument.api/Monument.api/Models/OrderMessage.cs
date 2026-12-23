using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

namespace Monument.Api.Models;

/// <summary>A wish of the customer or an answer of the workshop.</summary>
public class OrderMessage
{
    public Guid Id { get; set; } = Guid.NewGuid();

    [BsonRepresentation(BsonType.String)]
    public MessageAuthor Author { get; set; }
    public string Text { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

public enum MessageAuthor
{
    Customer,
    Staff
}
