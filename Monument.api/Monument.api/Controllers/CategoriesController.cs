using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Monument.Api.Contracts;
using Monument.Api.Models;
using Monument.Api.Services;

namespace Monument.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class CategoriesController(CategoryService categories) : ControllerBase
{
    [HttpGet]
    public Task<List<CategoryResponse>> GetAll(CancellationToken cancellationToken) => categories.GetAllAsync(cancellationToken);

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<CategoryResponse>> GetById(Guid id, CancellationToken cancellationToken) =>
        await categories.FindAsync(id, cancellationToken) is { } category ? category : NotFound();

    [HttpPost]
    [Authorize(Roles = nameof(UserRole.Admin))]
    public async Task<ActionResult<CategoryResponse>> Create(CategoryRequest request)
    {
        var category = await categories.CreateAsync(request);
        return CreatedAtAction(nameof(GetById), new { id = category.Id }, category);
    }

    [HttpPut("{id:guid}")]
    [Authorize(Roles = nameof(UserRole.Admin))]
    public async Task<ActionResult<CategoryResponse>> Update(Guid id, CategoryRequest request) =>
        await categories.UpdateAsync(id, request) is { } category ? category : NotFound();

    [HttpDelete("{id:guid}")]
    [Authorize(Roles = nameof(UserRole.Admin))]
    public async Task<IActionResult> Delete(Guid id) =>
        await categories.DeleteAsync(id) ? NoContent() : NotFound();
}
