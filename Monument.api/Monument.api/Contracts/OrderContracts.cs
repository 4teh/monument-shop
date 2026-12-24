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

    [Required, StringLength(25), RegularExpression(PhoneNumber.Pattern, ErrorMessage = PhoneNumber.Example)]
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

    /// <summary>The last stage reached, null when the work has not started.</summary>
    public ProductionStage? Stage { get; set; }

    [StringLength(2000)]
    public string? Notes { get; set; }
}

public class OrderQuery : PageQuery
{
    public OrderStatus? Status { get; set; }

    /// <summary>Only orders where the customer wrote something new.</summary>
    public bool OnlyUnread { get; set; }

    /// <summary>Part of the number, the customer's name or phone.</summary>
    [StringLength(100)]
    public string? Search { get; set; }
}

public record OrderItemResponse(Guid ProductId, string ProductName, decimal Price, int Quantity)
{
    public static OrderItemResponse From(OrderItem item) => new(item.ProductId, item.ProductName, item.Price, item.Quantity);
}

/// <summary>The answer to a new order. Nobody has proved whose phone it is, so there are no contacts.</summary>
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
    List<OrderMessageResponse> Messages,
    bool HasUnreadMessage,
    DateTime? CompletionDate,
    List<StageResponse> Stages,
    string? Notes)
{
    public static OrderResponse From(Order order) => new(
        order.Id, order.Number, order.Date, order.Status, order.Items.ConvertAll(OrderItemResponse.From),
        order.ProductName, order.Quantity, order.TotalPrice, order.CustomerName, order.CustomerPhone,
        order.CustomerEmail, order.CustomerComment, order.DeliveryType, order.DeliveryAddress, order.PaymentMethod,
        order.PaymentStatus, order.Payments.ConvertAll(PaymentAttempt.From),
        order.Messages.ConvertAll(OrderMessageResponse.From), order.HasUnreadMessage,
        order.CompletionDate, order.Stages.ConvertAll(StageResponse.From), order.Notes);
}

public record StageResponse(ProductionStage Stage, DateTime At)
{
    public static StageResponse From(StageMark mark) => new(mark.Stage, mark.At);
}

public record OrderMessageResponse(
    Guid Id, MessageAuthor Author, string Text, List<MessageFileResponse> Files, bool AsksApproval, DateTime? ApprovedAt, DateTime CreatedAt)
{
    public static OrderMessageResponse From(OrderMessage message) => new(
        message.Id, message.Author, message.Text, message.Files.ConvertAll(MessageFileResponse.From),
        message.AsksApproval, message.ApprovedAt, message.CreatedAt);
}

public record MessageFileResponse(Guid Id, string FileName)
{
    public static MessageFileResponse From(MessageFile file) => new(file.Id, file.FileName);
}

public record OrderMessageRequest([Required, StringLength(2000)] string Text);

/// <summary>A message with pictures, sent as a form. The text may be empty.</summary>
public class OrderFilesRequest
{
    public List<IFormFile> Files { get; set; } = [];

    [StringLength(2000)]
    public string? Text { get; set; }

    /// <summary>Only from the staff: the customer is asked to approve the sketch.</summary>
    public bool AsksApproval { get; set; }
}

/// <summary>The count tells which messages were on the screen: one that came in the meantime stays unread.</summary>
public record MarkMessagesReadRequest([Required, Range(0, int.MaxValue)] int? Count);

public record OrderStatistics(
    int TotalOrders,
    int PendingOrders,
    int InProgressOrders,
    int CompletedOrders,
    int CancelledOrders,
    decimal TotalRevenue,
    decimal PaidOnline,
    int UnreadOrders,
    List<DailyOrders> LastDays);

/// <summary>Orders of one day in Ukraine, without the cancelled ones.</summary>
public record DailyOrders(DateOnly Date, int Count, decimal Total);
