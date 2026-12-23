using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Monument.Api.Contracts;
using Monument.Api.Models;
using Monument.Api.Services;

namespace Monument.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class MaterialsController(MaterialService materials) : ControllerBase
{
    [HttpGet]
    public Task<List<MaterialResponse>> GetAll(CancellationToken cancellationToken) => materials.GetAllAsync(cancellationToken);

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<MaterialResponse>> GetById(Guid id, CancellationToken cancellationToken) =>
        await materials.FindAsync(id, cancellationToken) is { } material ? material : NotFound();

    [HttpPost]
    [Authorize(Roles = nameof(UserRole.Admin))]
    public async Task<ActionResult<MaterialResponse>> Create(MaterialRequest request)
    {
        var material = await materials.CreateAsync(request);
        return CreatedAtAction(nameof(GetById), new { id = material.Id }, material);
    }

    [HttpPut("{id:guid}")]
    [Authorize(Roles = nameof(UserRole.Admin))]
    public async Task<ActionResult<MaterialResponse>> Update(Guid id, MaterialRequest request) =>
        await materials.UpdateAsync(id, request) is { } material ? material : NotFound();

    [HttpDelete("{id:guid}")]
    [Authorize(Roles = nameof(UserRole.Admin))]
    public async Task<IActionResult> Delete(Guid id) =>
        await materials.DeleteAsync(id) ? NoContent() : NotFound();
}
