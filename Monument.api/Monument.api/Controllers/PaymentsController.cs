using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Monument.Api.Contracts;
using Monument.Api.Infrastructure;
using Monument.Api.Models;
using Monument.Api.Services.Payments;

namespace Monument.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class PaymentsController(PaymentService payments) : ControllerBase
{
    private const int MaxNotificationSize = 64 * 1024;

    /// <summary>The ways to pay that a customer can choose now.</summary>
    [HttpGet("methods")]
    public List<PaymentMethod> GetMethods() => payments.GetMethods();

    [HttpPost]
    [EnableRateLimiting(RateLimits.PublicForms)]
    public async Task<ActionResult<CheckoutResponse>> Start(StartPaymentRequest request, CancellationToken cancellationToken) =>
        await payments.StartAsync(request.Number, request.Phone, cancellationToken) is { } checkout
            ? checkout
            : Problem("Замовлення не знайдено. Перевірте номер і телефон", statusCode: StatusCodes.Status404NotFound);

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<PaymentResponse>> GetById(Guid id, CancellationToken cancellationToken) =>
        await payments.FindAsync(id, cancellationToken) is { } payment ? payment : NotFound();

    /// <summary>Called by the payment service. The signature covers the exact text, so the body is not parsed here.</summary>
    [HttpPost("webhook")]
    [RequestSizeLimit(MaxNotificationSize)]
    public async Task<IActionResult> Webhook([FromHeader(Name = "X-Signature")] string? signature)
    {
        using var reader = new StreamReader(Request.Body);
        return await payments.HandleNotificationAsync(await reader.ReadToEndAsync(), signature) ? Ok() : BadRequest();
    }

    /// <summary>The button of the demo payment page.</summary>
    [HttpPost("{id:guid}/fake-charge")]
    [EnableRateLimiting(RateLimits.PublicForms)]
    public async Task<IActionResult> FakeCharge(Guid id, FakeChargeRequest request, [FromServices] IServiceProvider services, CancellationToken cancellationToken)
    {
        if (services.GetService<FakeBank>() is not { } bank || await payments.FindAsync(id, cancellationToken) is not { } payment)
            return NotFound();
        if (payment.Status != PaymentStatus.Pending)
            throw new BusinessRuleException("Цей платіж уже завершено");

        return bank.TryCharge(payment, request.Scenario!.Value) ? Accepted() : StatusCode(StatusCodes.Status503ServiceUnavailable);
    }
}
