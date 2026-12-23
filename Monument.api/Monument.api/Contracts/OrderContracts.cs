using Monument.Api.Models;
using System.ComponentModel.DataAnnotations;

namespace Monument.Api.Contracts;

public record CreateOrderRequest
{
    [Required, MinLength(1), MaxLength(50)]
    public List<CreateOrderItem> Items { get; set; } = [];

    /// <summary>The total the customer saw. The order is refused when prices have changed since.</summary>
    public decimal? ExpectedTotal { get; set; }

    [Required, StringLength(100)]
    public string CustomerName { get; set; } = string.Empty;

    [Required, StringLength(25), RegularExpression(@"^\+?(?:[\s()\-]*[0-9]){9,15}[\s()\-]*$", ErrorMessage = "Наприклад, +380 50 111 22 33")]
    public string CustomerPhone { get; set; } = string.Empty;

    [EmailAddress, StringLength(200)]
    public string? CustomerEmail { get; set; }

    public DeliveryType? DeliveryType { get; set; }

    [StringLength(300)]
    public string? DeliveryAddress { get; set; }

    public PaymentMethod? PaymentMethod { get; set; }

    [StringLength(2000)]
    public string? Comment { get; set; }
}

public class CreateOrderItem
{
    public Guid ProductId { get; set; }

    [Range(1, 100)]
    public int Quantity { get; set; }
}

/// <summary>Replaces everything staff can edit in an order.</summary>
public class UpdateOrderRequest
{
    // Nullable, so that a request without a status is an error and not Pending.
    [Required]
    public OrderStatus? Status { get; set; }

    public DateTime? CompletionDate { get; set; }

    [StringLength(2000)]
    public string? Notes { get; set; }
}

public record TrackOrderRequest([Required, StringLength(20)] string Number, [Required, StringLength(25)] string Phone);

public class OrderQuery : PageQuery
{
    public OrderStatus? Status { get; set; }

    /// <summary>Part of the number, the customer's name or phone.</summary>
    [StringLength(100)]
    public string? Search { get; set; }
}

public record OrderItemResponse(Guid ProductId, string ProductName, decimal Price, int Quantity)
{
    public static OrderItemResponse From(OrderItem item) => new(item.ProductId, item.ProductName, item.Price, item.Quantity);
}

/// <summary>What the customer sees: no contacts and no notes of the staff.</summary>
public record OrderTracking(string Number, DateTime Date, OrderStatus Status, decimal TotalPrice, List<OrderItemResponse> Items, PaymentStatus? PaymentStatus)
{
    public static OrderTracking From(Order order) => new(
        order.Number, order.Date, order.Status, order.TotalPrice, order.Items.ConvertAll(OrderItemResponse.From), order.PaymentStatus);
}

/// <summary>What the staff sees.</summary>
public record OrderResponse(
    Guid Id,
    string Number,
    DateTime Date,
    OrderStatus Status,
    List<OrderItemResponse> Items,
    string ProductName,
    int Quantity,
    decimal TotalPrice,
    string CustomerName,
    string CustomerPhone,
    string? CustomerEmail,
    string? CustomerComment,
    DeliveryType? DeliveryType,
    string? DeliveryAddress,
    PaymentMethod? PaymentMethod,
    PaymentStatus? PaymentStatus,
    List<PaymentAttempt> Payments,
    DateTime? CompletionDate,
    string? Notes)
{
    public static OrderResponse From(Order order) => new(
        order.Id, order.Number, order.Date, order.Status, order.Items.ConvertAll(OrderItemResponse.From),
        order.ProductName, order.Quantity, order.TotalPrice, order.CustomerName, order.CustomerPhone,
        order.CustomerEmail, order.CustomerComment, order.DeliveryType, order.DeliveryAddress, order.PaymentMethod,
        order.PaymentStatus, order.Payments.ConvertAll(PaymentAttempt.From),
        order.CompletionDate, order.Notes);
}

public record OrderStatistics(
    int TotalOrders,
    int PendingOrders,
    int InProgressOrders,
    int CompletedOrders,
    int CancelledOrders,
    decimal TotalRevenue,
    decimal PaidOnline,
    List<DailyOrders> LastDays);

/// <summary>Orders of one day in Ukraine, without the cancelled ones.</summary>
public record DailyOrders(DateOnly Date, int Count, decimal Total);
