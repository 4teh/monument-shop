using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Monument.Api.Contracts;
using Monument.Api.Models;
using Monument.Api.Services;

namespace Monument.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ProductsController(ProductService products) : ControllerBase
{
    [HttpGet]
    public Task<PagedResponse<ProductResponse>> GetPage([FromQuery] ProductQuery query, CancellationToken cancellationToken) =>
        products.GetPageAsync(query, cancellationToken);

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<ProductResponse>> GetById(Guid id, CancellationToken cancellationToken) =>
        await products.FindAsync(id, cancellationToken) is { } product ? product : NotFound();

    [HttpPost]
    [Authorize(Roles = nameof(UserRole.Admin))]
    public async Task<ActionResult<ProductResponse>> Create(ProductRequest request)
    {
        var product = await products.CreateAsync(request);
        return CreatedAtAction(nameof(GetById), new { id = product.Id }, product);
    }

    [HttpPut("{id:guid}")]
    [Authorize(Roles = nameof(UserRole.Admin))]
    public async Task<ActionResult<ProductResponse>> Update(Guid id, ProductRequest request) =>
        await products.UpdateAsync(id, request) is { } product ? product : NotFound();

    [HttpDelete("{id:guid}")]
    [Authorize(Roles = nameof(UserRole.Admin))]
    public async Task<IActionResult> Delete(Guid id) =>
        await products.DeleteAsync(id) ? NoContent() : NotFound();
}
