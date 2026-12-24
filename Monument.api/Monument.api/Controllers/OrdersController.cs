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
public class OrdersController(OrderService orders, OrderMessageService messages, ImageService images) : ControllerBase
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

    [HttpPut("{id:guid}")]
    public async Task<ActionResult<OrderResponse>> Update(Guid id, UpdateOrderRequest request) =>
        await orders.UpdateAsync(id, request) is { } order ? order : NotFound();

    [HttpPost("{id:guid}/messages")]
    public async Task<ActionResult<OrderResponse>> AddMessage(Guid id, OrderMessageRequest request) =>
        await messages.AddFromStaffAsync(id, request.Text) is { } order ? order : NotFound();

    [HttpPost("{id:guid}/files")]
    [RequestSizeLimit(OrderMessageService.MaxFilesPerMessage * ImageService.MaxFileSize)]
    public async Task<ActionResult<OrderResponse>> AddFiles(Guid id, [FromForm] OrderFilesRequest request) =>
        await messages.AddFromStaffAsync(id, request.Text, request.Files.ToImageFiles(), request.AsksApproval) is { } order ? order : NotFound();

    [HttpGet("{id:guid}/files/{fileId:guid}")]
    public async Task<IActionResult> GetFile(Guid id, Guid fileId, CancellationToken cancellationToken) =>
        await images.FindOrderFileAsync(id, fileId, cancellationToken) is { } file ? this.PrivateFile(file) : NotFound();

    [HttpPatch("{id:guid}/messages/read")]
    public async Task<IActionResult> MarkMessagesAsRead(Guid id, MarkMessagesReadRequest request)
    {
        await messages.MarkAsReadAsync(id, request.Count!.Value);
        return NoContent();
    }

    [HttpDelete("{id:guid}")]
    [Authorize(Roles = nameof(UserRole.Admin))]
    public async Task<IActionResult> Delete(Guid id) =>
        await orders.DeleteAsync(id) ? NoContent() : NotFound();
}
