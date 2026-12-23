using Microsoft.AspNetCore.SignalR;
using MongoDB.Driver;
using MongoDB.Driver.Linq;
using Monument.Api.Contracts;
using Monument.Api.Data;
using Monument.Api.Infrastructure;
using Monument.Api.Models;

namespace Monument.Api.Services.Payments;

/// <summary>
/// Payments live inside their order, so every step is one atomic change of one document.
/// Without a gateway online payment is turned off.
/// </summary>
public class PaymentService(
    MongoContext db,
    IHubContext<DataSyncHub, IDataSyncClient> hub,
    ILogger<PaymentService> logger,
    IPaymentGateway? gateway = null)
{
    public List<PaymentMethod> GetMethods() =>
        Enum.GetValues<PaymentMethod>().Where(method => method != PaymentMethod.Online || gateway != null).ToList();

    /// <summary>Starts a payment, or continues the one that is not finished yet.</summary>
    /// <returns>Null when there is no such order for this phone.</returns>
    public async Task<CheckoutResponse?> StartAsync(string number, string phone, CancellationToken cancellationToken)
    {
        if (gateway == null)
            throw new BusinessRuleException("Онлайн-оплата зараз недоступна");

        var order = await db.Orders.Find(o => o.Number == Order.NormalizeNumber(number)).FirstOrDefaultAsync(cancellationToken);
        if (order == null || !order.IsForPhone(phone))
            return null;
        if (order.PaymentMethod != PaymentMethod.Online)
            throw new BusinessRuleException("Для цього замовлення обрано інший спосіб оплати");

        // The rules are a part of the filter: two clicks at the same time start one payment.
        await db.Orders.UpdateOneAsync(
            o => o.Id == order.Id && Order.OpenStatuses.Contains(o.Status) && !o.Payments.Any(p => p.Status != PaymentStatus.Failed),
            Builders<Order>.Update.Push(o => o.Payments, new Payment { Amount = order.TotalPrice }),
            cancellationToken: CancellationToken.None);

        order = await db.Orders.Find(o => o.Id == order.Id).FirstOrDefaultAsync(cancellationToken);
        if (order == null)
            return null;
        if (order.PaymentStatus == PaymentStatus.Paid)
            throw new BusinessRuleException("Замовлення вже оплачено");
        if (!Order.OpenStatuses.Contains(order.Status))
            throw new BusinessRuleException("Замовлення вже закрите, оплатити його не можна");

        // Another tab could have finished it a moment ago.
        if (order.Payments.Find(p => p.Status == PaymentStatus.Pending) is not { } payment)
            throw new BusinessRuleException("Попередня оплата щойно завершилася. Спробуйте ще раз");

        return new CheckoutResponse(await gateway.CreateCheckoutAsync(payment, order.Number, cancellationToken));
    }

    public async Task<PaymentResponse?> FindAsync(Guid id, CancellationToken cancellationToken)
    {
        var order = await FindOrderAsync(id, cancellationToken);
        return order == null ? null : PaymentResponse.From(order, order.Payments.Single(p => p.Id == id));
    }

    /// <summary>
    /// Saves the result the gateway has sent. Gateways repeat notifications, so only the first one changes the order.
    /// A payment of an order that was cancelled in the meantime is saved too: the money has to be returned.
    /// </summary>
    /// <returns>False when the notification is not to be trusted.</returns>
    public async Task<bool> HandleNotificationAsync(string body, string? signature)
    {
        if (gateway?.ReadNotification(body, signature) is not { } notification)
        {
            logger.LogWarning("A payment notification with a wrong signature was rejected");
            return false;
        }

        var order = await FindOrderAsync(notification.PaymentId, CancellationToken.None);
        var payment = order?.Payments.Single(p => p.Id == notification.PaymentId);
        if (order == null || payment!.Amount != notification.Amount)
        {
            logger.LogError("Payment {Id} with amount {Amount} does not match any order", notification.PaymentId, notification.Amount);
            return false;
        }

        var status = notification.IsPaid ? PaymentStatus.Paid : PaymentStatus.Failed;
        var result = await db.Orders.UpdateOneAsync(
            Builders<Order>.Filter.ElemMatch(o => o.Payments, p => p.Id == payment.Id && p.Status == PaymentStatus.Pending),
            Builders<Order>.Update
                .Set(o => o.Payments.FirstMatchingElement().Status, status)
                .Set(o => o.Payments.FirstMatchingElement().TransactionId, notification.TransactionId)
                .Set(o => o.Payments.FirstMatchingElement().CompletedAt, DateTime.UtcNow));

        if (result.ModifiedCount > 0)
        {
            logger.LogInformation("Order {Number}: payment {Id} is {Status}", order.Number, payment.Id, status);
            await hub.Clients.Group(DataSyncHub.Staff).OrdersChanged();
        }
        else if (payment.Status != status)
            logger.LogError("Order {Number}: payment {Id} was {OldStatus}, but the gateway now says {Status}",
                order.Number, payment.Id, payment.Status, status);

        return true;
    }

    private Task<Order?> FindOrderAsync(Guid paymentId, CancellationToken cancellationToken) =>
        db.Orders.Find(o => o.Payments.Any(p => p.Id == paymentId)).FirstOrDefaultAsync(cancellationToken)!;
}
