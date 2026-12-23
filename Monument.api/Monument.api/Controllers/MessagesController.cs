using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Monument.Api.Contracts;
using Monument.Api.Infrastructure;
using Monument.Api.Models;
using Monument.Api.Services;

namespace Monument.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class MessagesController(MessageService messages) : ControllerBase
{
    [HttpGet]
    public Task<PagedResponse<MessageResponse>> GetPage([FromQuery] PageQuery query, CancellationToken cancellationToken) =>
        messages.GetPageAsync(query, cancellationToken);

    [HttpGet("statistics")]
    public Task<MessageStatistics> GetStatistics(CancellationToken cancellationToken) => messages.GetStatisticsAsync(cancellationToken);

    [HttpPost]
    [AllowAnonymous]
    [EnableRateLimiting(RateLimits.PublicForms)]
    public async Task<IActionResult> Create(CreateMessageRequest request)
    {
        await messages.CreateAsync(request);
        return NoContent();
    }

    [HttpPatch("{id:guid}/read")]
    public async Task<IActionResult> MarkAsRead(Guid id, MarkAsReadRequest request) =>
        await messages.MarkAsReadAsync(id, request.IsRead!.Value) ? NoContent() : NotFound();

    [HttpPatch("{id:guid}/notes")]
    public async Task<IActionResult> UpdateNotes(Guid id, UpdateNotesRequest request) =>
        await messages.UpdateNotesAsync(id, request.Notes) ? NoContent() : NotFound();

    [HttpPatch("{id:guid}/replied")]
    public async Task<IActionResult> MarkAsReplied(Guid id) =>
        await messages.MarkAsRepliedAsync(id) ? NoContent() : NotFound();

    [HttpDelete("{id:guid}")]
    [Authorize(Roles = nameof(UserRole.Admin))]
    public async Task<IActionResult> Delete(Guid id) =>
        await messages.DeleteAsync(id) ? NoContent() : NotFound();
}
