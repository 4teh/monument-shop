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
    public Task<List<Order>> GetAll([FromQuery] OrderStatus? status) => orders.GetAllAsync(status);

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<Order>> GetById(Guid id) =>
        await orders.FindAsync(id) is { } order ? order : NotFound();

    [HttpGet("statistics")]
    public Task<OrderStatistics> GetStatistics() => orders.GetStatisticsAsync();

    [HttpPost]
    [AllowAnonymous]
    [EnableRateLimiting(RateLimits.PublicForms)]
    public async Task<ActionResult<Order>> Create(
        CreateOrderRequest request,
        [FromHeader(Name = "Idempotency-Key"), StringLength(100)] string? idempotencyKey)
    {
        var order = await orders.CreateAsync(request, idempotencyKey);
        return CreatedAtAction(nameof(GetById), new { id = order.Id }, order);
    }

    // POST keeps the phone out of the URL, which ends up in logs and browser history.
    [HttpPost("track")]
    [AllowAnonymous]
    [EnableRateLimiting(RateLimits.PublicForms)]
    public async Task<ActionResult<OrderTracking>> Track(TrackOrderRequest request) =>
        await orders.TrackAsync(request.Number, request.Phone) is { } order
            ? order
            : Problem("Замовлення не знайдено. Перевірте номер і телефон", statusCode: StatusCodes.Status404NotFound);

    [HttpPut("{id:guid}")]
    [Authorize(Roles = nameof(UserRole.Admin))]
    public async Task<ActionResult<Order>> Update(Guid id, UpdateOrderRequest request) =>
        await orders.UpdateAsync(id, request) is { } order ? order : NotFound();

    [HttpDelete("{id:guid}")]
    [Authorize(Roles = nameof(UserRole.Admin))]
    public async Task<IActionResult> Delete(Guid id) =>
        await orders.DeleteAsync(id) ? NoContent() : NotFound();
}
