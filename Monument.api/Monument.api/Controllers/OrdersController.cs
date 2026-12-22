using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Monument.Api.Contracts;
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
    public async Task<ActionResult<Order>> Create(
        CreateOrderRequest request,
        [FromHeader(Name = "Idempotency-Key"), StringLength(100)] string? idempotencyKey)
    {
        var order = await orders.CreateAsync(request, idempotencyKey);
        return CreatedAtAction(nameof(GetById), new { id = order.Id }, order);
    }

    [HttpGet("track")]
    [AllowAnonymous]
    public async Task<ActionResult<OrderTracking>> Track([FromQuery] string number, [FromQuery] string phone) =>
        await orders.TrackAsync(number, phone) is { } order
            ? order
            : Problem("Замовлення не знайдено. Перевірте номер і телефон", statusCode: StatusCodes.Status404NotFound);

    [HttpPatch("{id:guid}")]
    [Authorize(Roles = nameof(UserRole.Admin))]
    public async Task<ActionResult<Order>> Update(Guid id, UpdateOrderRequest request) =>
        await orders.UpdateAsync(id, request) is { } order ? order : NotFound();

    [HttpDelete("{id:guid}")]
    [Authorize(Roles = nameof(UserRole.Admin))]
    public async Task<IActionResult> Delete(Guid id) =>
        await orders.DeleteAsync(id) ? NoContent() : NotFound();
}
