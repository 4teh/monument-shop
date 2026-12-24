using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Monument.Api.Contracts;
using Monument.Api.Models;
using Monument.Api.Services;

namespace Monument.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ImagesController(ImageService images) : ControllerBase
{
    private const int MaxFiles = 10;

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> Get(Guid id, CancellationToken cancellationToken)
    {
        var image = await images.FindAsync(id, cancellationToken);
        if (image == null)
            return NotFound();

        // The content behind an id never changes.
        Response.Headers.CacheControl = "public, max-age=31536000, immutable";
        return File(image.Data, image.ContentType);
    }

    [HttpPost]
    [Authorize(Roles = nameof(UserRole.Admin))]
    [RequestSizeLimit(MaxFiles * ImageService.MaxFileSize)]
    public async Task<ActionResult<ImageUploadResult>> Upload(List<IFormFile> files, [FromQuery] ImageCategory category = ImageCategory.Other)
    {
        if (category == ImageCategory.Orders)
            return Problem("Файли замовлень додаються в листуванні", statusCode: StatusCodes.Status400BadRequest);

        if (files.Count is 0 or > MaxFiles)
            return Problem($"Додайте від 1 до {MaxFiles} зображень", statusCode: StatusCodes.Status400BadRequest);

        return await images.SaveAsync(files.Select(f => new ImageFile(f.FileName, f.Length, f.OpenReadStream())), category);
    }
}
