using Monument.Api.Models;

namespace Monument.Api.Services.Payments;

/// <summary>A payment service such as LiqPay or WayForPay.</summary>
public interface IPaymentGateway
{
    /// <summary>Registers the payment and returns the address of the page where the customer pays.</summary>
    Task<string> CreateCheckoutAsync(Payment payment, string orderNumber, CancellationToken cancellationToken);

    /// <returns>Null when the notification was not signed by the gateway.</returns>
    PaymentNotification? ReadNotification(string body, string? signature);
}

/// <summary>The final result of a payment.</summary>
public record PaymentNotification(Guid PaymentId, bool IsPaid, decimal Amount, string TransactionId);
