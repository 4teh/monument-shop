using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Monument.Api.Contracts;
using Monument.Api.Infrastructure;
using Monument.Api.Models;
using Monument.Api.Services;
using System.ComponentModel.DataAnnotations;

namespace Monument.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class OrdersController(OrderService orders) : ControllerBase
{
    [HttpGet]
    public Task<PagedResponse<OrderResponse>> GetPage([FromQuery] OrderQuery query, CancellationToken cancellationToken) =>
        orders.GetPageAsync(query, cancellationToken);

    [HttpGet("planned")]
    public Task<List<OrderResponse>> GetPlanned(CancellationToken cancellationToken) => orders.GetPlannedAsync(cancellationToken);

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<OrderResponse>> GetById(Guid id, CancellationToken cancellationToken) =>
        await orders.FindAsync(id, cancellationToken) is { } order ? order : NotFound();

    [HttpGet("statistics")]
    public Task<OrderStatistics> GetStatistics(CancellationToken cancellationToken) => orders.GetStatisticsAsync(cancellationToken);

    [HttpPost]
    [AllowAnonymous]
    [EnableRateLimiting(RateLimits.PublicForms)]
    public async Task<ActionResult<OrderTracking>> Create(
        CreateOrderRequest request,
        [FromHeader(Name = "Idempotency-Key"), StringLength(100)] string? idempotencyKey) =>
        StatusCode(StatusCodes.Status201Created, await orders.CreateAsync(request, idempotencyKey));

    // POST keeps the phone out of the URL, which ends up in logs and browser history.
    [HttpPost("track")]
    [AllowAnonymous]
    [EnableRateLimiting(RateLimits.PublicForms)]
    public async Task<ActionResult<OrderTracking>> Track(TrackOrderRequest request, CancellationToken cancellationToken) =>
        await orders.TrackAsync(request.Number, request.Phone, cancellationToken) is { } order
            ? order
            : Problem("Замовлення не знайдено. Перевірте номер і телефон", statusCode: StatusCodes.Status404NotFound);

    [HttpPut("{id:guid}")]
    public async Task<ActionResult<OrderResponse>> Update(Guid id, UpdateOrderRequest request) =>
        await orders.UpdateAsync(id, request) is { } order ? order : NotFound();

    [HttpDelete("{id:guid}")]
    [Authorize(Roles = nameof(UserRole.Admin))]
    public async Task<IActionResult> Delete(Guid id) =>
        await orders.DeleteAsync(id) ? NoContent() : NotFound();
}
