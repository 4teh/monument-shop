using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;
using System.Text.Json.Serialization;

namespace Monument.Api.Models;

public class Order
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string Number { get; set; } = string.Empty;
    public List<OrderItem> Items { get; set; } = [];

    /// <summary>Chosen by the client. A repeated request with the same key does not create a second order.</summary>
    [JsonIgnore]
    public string? IdempotencyKey { get; set; }

    /// <summary>Hash of the request that created the order: the key is only valid for the same request.</summary>
    [JsonIgnore]
    public string? RequestHash { get; set; }

    // Summary of Items for order lists. Orders created before the cart existed have only these fields.
    public Guid ProductId { get; set; }
    public string ProductName { get; set; } = string.Empty;
    public int Quantity { get; set; }

    public decimal TotalPrice { get; set; }

    public string CustomerName { get; set; } = string.Empty;
    public string CustomerPhone { get; set; } = string.Empty;
    public string? CustomerEmail { get; set; }
    public string? CustomerComment { get; set; }

    [BsonRepresentation(BsonType.String)]
    public DeliveryType? DeliveryType { get; set; }
    public string? DeliveryAddress { get; set; }

    [BsonRepresentation(BsonType.String)]
    public PaymentMethod? PaymentMethod { get; set; }

    public DateTime Date { get; set; } = DateTime.UtcNow;
    public OrderStatus Status { get; set; } = OrderStatus.Pending;

    /// <summary>The date the order has to be ready by.</summary>
    public DateTime? CompletionDate { get; set; }
    public string? Notes { get; set; }
}

public class OrderItem
{
    public Guid ProductId { get; set; }
    public string ProductName { get; set; } = string.Empty;
    public decimal Price { get; set; }
    public int Quantity { get; set; }
}

public enum DeliveryType
{
    Pickup,
    Delivery,
    DeliveryWithInstallation
}

public enum PaymentMethod
{
    Cash,
    BankTransfer
}

public enum OrderStatus
{
    Pending,
    InProgress,
    Completed,
    Cancelled
}
