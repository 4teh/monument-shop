using Monument.Api.Models;
using System.ComponentModel.DataAnnotations;

namespace Monument.Api.Contracts;

/// <summary>The customer proves with the number and the phone that the order is theirs.</summary>
public record StartPaymentRequest([Required, StringLength(20)] string Number, [Required, StringLength(25)] string Phone);

public record CheckoutResponse(string Url);

/// <summary>Open to anyone who knows the id of the payment, so it says nothing about the customer.</summary>
public record PaymentResponse(Guid Id, string OrderNumber, decimal Amount, PaymentStatus Status)
{
    public static PaymentResponse From(Order order, Payment payment) => new(payment.Id, order.Number, payment.Amount, payment.Status);
}

/// <summary>An attempt as the staff sees it.</summary>
public record PaymentAttempt(Guid Id, decimal Amount, PaymentStatus Status, string? TransactionId, DateTime CreatedAt, DateTime? CompletedAt)
{
    public static PaymentAttempt From(Payment payment) =>
        new(payment.Id, payment.Amount, payment.Status, payment.TransactionId, payment.CreatedAt, payment.CompletedAt);
}

/// <summary>There is deliberately no card data: the page sends only what the bank should do.</summary>
public record FakeChargeRequest([Required] FakePaymentScenario? Scenario);

public enum FakePaymentScenario
{
    Approve,
    Decline,
    ApproveSlowly
}
