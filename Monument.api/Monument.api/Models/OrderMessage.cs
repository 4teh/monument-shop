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
    public List<MessageFile> Files { get; set; } = [];

    /// <summary>The staff sent a sketch and wait for the customer to approve it.</summary>
    public bool AsksApproval { get; set; }
    public DateTime? ApprovedAt { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

/// <summary>A picture attached to a message, stored in the images with the order's id.</summary>
public class MessageFile
{
    public Guid Id { get; set; }
    public string FileName { get; set; } = string.Empty;
}

public enum MessageAuthor
{
    Customer,
    Staff
}
