using Monument.Api.Models;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;

namespace Monument.Api.Services.Payments;

/// <summary>
/// Stands in for a real payment service. The payment page belongs to this site, and the result comes
/// as a signed notification through the same checks as a real one.
/// </summary>
public class FakePaymentGateway : IPaymentGateway
{
    // Only this process signs and checks, so the key does not have to be configured.
    private readonly byte[] _key = RandomNumberGenerator.GetBytes(32);

    public Task<string> CreateCheckoutAsync(Payment payment, string orderNumber, CancellationToken cancellationToken) =>
        Task.FromResult($"/pay/{payment.Id}");

    public PaymentNotification? ReadNotification(string body, string? signature)
    {
        var isSigned = CryptographicOperations.FixedTimeEquals(
            Encoding.UTF8.GetBytes(Sign(body)), Encoding.UTF8.GetBytes(signature ?? string.Empty));
        return isSigned ? JsonSerializer.Deserialize<PaymentNotification>(body) : null;
    }

    public (string Body, string Signature) CreateNotification(PaymentNotification notification)
    {
        var body = JsonSerializer.Serialize(notification);
        return (body, Sign(body));
    }

    private string Sign(string body) => Convert.ToHexString(HMACSHA256.HashData(_key, Encoding.UTF8.GetBytes(body)));
}
