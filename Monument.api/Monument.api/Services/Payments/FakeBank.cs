using Monument.Api.Contracts;
using System.Threading.Channels;

namespace Monument.Api.Services.Payments;

/// <summary>Plays the bank behind <see cref="FakePaymentGateway"/>: thinks for a while and reports the result.</summary>
public class FakeBank(FakePaymentGateway gateway, IServiceScopeFactory scopes, ILogger<FakeBank> logger) : BackgroundService
{
    // Kept in memory. After a restart the payment is still pending, and the customer can send the form again.
    private readonly Channel<(PaymentResponse Payment, FakePaymentScenario Scenario)> _queue =
        Channel.CreateBounded<(PaymentResponse, FakePaymentScenario)>(100);

    public bool TryCharge(PaymentResponse payment, FakePaymentScenario scenario) => _queue.Writer.TryWrite((payment, scenario));

    // Payments do not wait for each other.
    protected override Task ExecuteAsync(CancellationToken stoppingToken) =>
        Parallel.ForEachAsync(
            _queue.Reader.ReadAllAsync(stoppingToken),
            new ParallelOptions { MaxDegreeOfParallelism = 20, CancellationToken = stoppingToken },
            async (request, cancellationToken) =>
            {
                await Task.Delay(TimeSpan.FromSeconds(request.Scenario == FakePaymentScenario.ApproveSlowly ? 6 : 1), cancellationToken);
                await ReportAsync(request.Payment, request.Scenario != FakePaymentScenario.Decline);
            });

    private async Task ReportAsync(PaymentResponse payment, bool isPaid)
    {
        try
        {
            var (body, signature) = gateway.CreateNotification(
                new PaymentNotification(payment.Id, isPaid, payment.Amount, $"FAKE-{Guid.NewGuid():N}"));

            await using var scope = scopes.CreateAsyncScope();
            await scope.ServiceProvider.GetRequiredService<PaymentService>().HandleNotificationAsync(body, signature);
        }
        catch (Exception exception)
        {
            logger.LogError(exception, "The result of payment {Id} was not delivered", payment.Id);
        }
    }
}
