using Monument.Api.Models;
using System.ComponentModel.DataAnnotations;

namespace Monument.Api.Contracts;

public record PhoneCodeRequest(
    [Required, StringLength(25), RegularExpression(PhoneNumber.Pattern, ErrorMessage = PhoneNumber.Example)] string Phone);

/// <param name="DemoCode">Only when messages are not really sent: the site shows the code itself.</param>
public record PhoneCodeResponse(string? DemoCode);

public record CustomerLoginRequest([Required, StringLength(25)] string Phone, [Required, StringLength(10)] string Code);

public record CustomerLoginResponse(string Token);

/// <summary>What the customer sees in the account: no notes and no deadline of the staff.</summary>
public record CustomerOrder(
    Guid Id,
    string Number,
    DateTime Date,
    OrderStatus Status,
    List<OrderItemResponse> Items,
    decimal TotalPrice,
    string? CustomerComment,
    DeliveryType? DeliveryType,
    string? DeliveryAddress,
    PaymentMethod? PaymentMethod,
    PaymentStatus? PaymentStatus,
    List<OrderMessageResponse> Messages)
{
    public static CustomerOrder From(Order order) => new(
        order.Id, order.Number, order.Date, order.Status, ItemsOf(order), order.TotalPrice, order.CustomerComment,
        order.DeliveryType, order.DeliveryAddress, order.PaymentMethod, order.PaymentStatus,
        order.Messages.ConvertAll(OrderMessageResponse.From));

    // Orders created before the cart existed have no item list.
    private static List<OrderItemResponse> ItemsOf(Order order) => order.Items.Count > 0
        ? order.Items.ConvertAll(OrderItemResponse.From)
        : [new(order.Id, order.ProductName, order.TotalPrice / Math.Max(1, order.Quantity), order.Quantity)];
}
