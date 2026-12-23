using Monument.Api.Models;
using System.ComponentModel.DataAnnotations;

namespace Monument.Api.Contracts;

public class CreateOrderRequest
{
    [Required, MinLength(1), MaxLength(50)]
    public List<CreateOrderItem> Items { get; set; } = [];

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

/// <summary>Public view of an order: no customer contacts.</summary>
public record OrderTracking(string Number, DateTime Date, OrderStatus Status, decimal TotalPrice, List<OrderItem> Items);

public record OrderStatistics(
    int TotalOrders,
    int PendingOrders,
    int InProgressOrders,
    int CompletedOrders,
    int CancelledOrders,
    decimal TotalRevenue);
