using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

namespace Monument.Api.Models;

/// <summary>One attempt to pay for an order. After a failure the customer gets a new one.</summary>
public class Payment
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public decimal Amount { get; set; }

    [BsonRepresentation(BsonType.String)]
    public PaymentStatus Status { get; set; } = PaymentStatus.Pending;

    /// <summary>The number in the system of the gateway, needed for refunds.</summary>
    public string? TransactionId { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? CompletedAt { get; set; }
}

public enum PaymentStatus
{
    Pending,
    Paid,
    Failed
}
