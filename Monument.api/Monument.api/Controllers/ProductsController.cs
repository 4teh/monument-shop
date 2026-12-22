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
    public Task<List<Product>> GetAll([FromQuery] Guid? categoryId) => products.GetAllAsync(categoryId);

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<Product>> GetById(Guid id) =>
        await products.FindAsync(id) is { } product ? product : NotFound();

    [HttpPost]
    [Authorize(Roles = nameof(UserRole.Admin))]
    public async Task<ActionResult<Product>> Create(ProductRequest request)
    {
        var product = await products.CreateAsync(request);
        return CreatedAtAction(nameof(GetById), new { id = product.Id }, product);
    }

    [HttpPut("{id:guid}")]
    [Authorize(Roles = nameof(UserRole.Admin))]
    public async Task<ActionResult<Product>> Update(Guid id, ProductRequest request) =>
        await products.UpdateAsync(id, request) is { } product ? product : NotFound();

    [HttpDelete("{id:guid}")]
    [Authorize(Roles = nameof(UserRole.Admin))]
    public async Task<IActionResult> Delete(Guid id) =>
        await products.DeleteAsync(id) ? NoContent() : NotFound();
}
