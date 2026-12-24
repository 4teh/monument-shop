using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

namespace Monument.Api.Models;

public class Order
{
    /// <summary>Completed and cancelled orders are closed.</summary>
    public static readonly OrderStatus[] OpenStatuses = [OrderStatus.Pending, OrderStatus.InProgress];

    public Guid Id { get; set; } = Guid.NewGuid();
    public string Number { get; set; } = string.Empty;
    public List<OrderItem> Items { get; set; } = [];

    /// <summary>Chosen by the client. A repeated request with the same key does not create a second order.</summary>
    public string? IdempotencyKey { get; set; }

    /// <summary>Hash of the request that created the order: the key is only valid for the same request.</summary>
    public string? RequestHash { get; set; }

    // Summary of Items for order lists. Orders created before the cart existed have only these fields.
    public string ProductName { get; set; } = string.Empty;
    public int Quantity { get; set; }

    public decimal TotalPrice { get; set; }

    public string CustomerName { get; set; } = string.Empty;
    public string CustomerPhone { get; set; } = string.Empty;

    /// <summary>The phone as <see cref="PhoneNumber.Normalize"/> writes it, to find all orders of a customer.</summary>
    public string? CustomerPhoneKey { get; set; }
    public string? CustomerEmail { get; set; }
    public string? CustomerComment { get; set; }

    [BsonRepresentation(BsonType.String)]
    public DeliveryType? DeliveryType { get; set; }
    public string? DeliveryAddress { get; set; }

    [BsonRepresentation(BsonType.String)]
    public PaymentMethod? PaymentMethod { get; set; }

    /// <summary>Attempts to pay online, the last one is current.</summary>
    public List<Payment> Payments { get; set; } = [];

    /// <summary>The conversation about wishes and corrections.</summary>
    public List<OrderMessage> Messages { get; set; } = [];

    /// <summary>The customer wrote something the staff has not opened yet.</summary>
    public bool HasUnreadMessage { get; set; }

    /// <summary>The staff answered something the customer has not seen in the account yet.</summary>
    public bool HasUnreadReply { get; set; }

    public DateTime Date { get; set; } = DateTime.UtcNow;

    [BsonRepresentation(BsonType.String)]
    public OrderStatus Status { get; set; } = OrderStatus.Pending;

    /// <summary>The stages already passed, in order, each with the day it was reached.</summary>
    public List<StageMark> Stages { get; set; } = [];

    /// <summary>The date the order has to be ready by.</summary>
    public DateTime? CompletionDate { get; set; }
    public string? Notes { get; set; }

    /// <summary>Null when the order is not paid online.</summary>
    [BsonIgnore]
    public PaymentStatus? PaymentStatus =>
        PaymentMethod != Models.PaymentMethod.Online ? null : Payments.LastOrDefault()?.Status ?? Models.PaymentStatus.Pending;

    public static string NormalizeNumber(string number) => number.Trim().ToUpperInvariant();

    public bool IsForPhone(string phone) =>
        PhoneNumber.Normalize(phone) is { Length: > 0 } key && key == PhoneNumber.Normalize(CustomerPhone);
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
    BankTransfer,
    Online
}

/// <summary>The steps of making a monument, in order.</summary>
public enum ProductionStage
{
    SketchApproved,
    StoneReady,
    Engraved,
    Ready,
    Installed
}

public class StageMark
{
    [BsonRepresentation(BsonType.String)]
    public ProductionStage Stage { get; set; }
    public DateTime At { get; set; }

    /// <summary>
    /// The stages up to the reached one, keeping the days of those passed before.
    /// Null means the work has not started; moving back forgets the later stages.
    /// </summary>
    public static List<StageMark> UpTo(ProductionStage? reached, List<StageMark> passed, DateTime now) =>
        reached is not { } last
            ? []
            : Enum.GetValues<ProductionStage>()
                .Where(stage => stage <= last)
                .Select(stage => passed.Find(m => m.Stage == stage) ?? new StageMark { Stage = stage, At = now })
                .ToList();
}

public enum OrderStatus
{
    Pending,
    InProgress,
    Completed,
    Cancelled
}
