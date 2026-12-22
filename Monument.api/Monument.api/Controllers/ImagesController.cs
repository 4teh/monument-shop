using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Monument.api.Services;
using Monument.api.Models;        // <-- додано простір імен з моделями
using System.ComponentModel.DataAnnotations;

namespace Monument.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ImagesController : ControllerBase
{
    private readonly ImageStorageService _imageStorage;
    private readonly ILogger<ImagesController> _logger;

    public ImagesController(
        ImageStorageService imageStorage,
        ILogger<ImagesController> logger)
    {
        _imageStorage = imageStorage;
        _logger = logger;
    }

    /// <summary>
    /// Завантажити одне зображення
    /// </summary>
    [Authorize(Roles = "Admin")]
    [HttpPost("upload")]
    [RequestSizeLimit(10_485_760)] // 10 MB
    public async Task<ActionResult<ImageUploadResponse>> Upload(
        [Required] IFormFile file,
        [FromQuery] ImageCategory category = ImageCategory.Other)
    {
        try
        {
            var validationResult = ValidateImage(file);
            if (!validationResult.IsValid)
                return BadRequest(new { message = validationResult.Error });

            var imageUrl = await _imageStorage.SaveImageAsync(file, category);

            _logger.LogInformation(
                "Image uploaded: {FileName}, Category: {Category}, Size: {Size} bytes",
                file.FileName, category, file.Length
            );

            return Ok(new ImageUploadResponse
            {
                Url = imageUrl,
                FileName = file.FileName,
                Size = file.Length,
                Category = category.ToString().ToLower()
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error uploading image");
            return StatusCode(500, new { message = "Error uploading image" });
        }
    }

    /// <summary>
    /// Завантажити кілька зображень одночасно
    /// </summary>
    [Authorize(Roles = "Admin")]
    [HttpPost("upload-multiple")]
    [RequestSizeLimit(52_428_800)] // 50 MB
    public async Task<ActionResult<MultipleImageUploadResponse>> UploadMultiple(
        [Required] List<IFormFile> files,
        [FromQuery] ImageCategory category = ImageCategory.Other)
    {
        if (files.Count > 10)
            return BadRequest(new { message = "Maximum 10 files allowed" });

        var responses = new List<ImageUploadResponse>();
        var errors = new List<string>();

        foreach (var file in files)
        {
            try
            {
                var validationResult = ValidateImage(file);
                if (!validationResult.IsValid)
                {
                    errors.Add($"{file.FileName}: {validationResult.Error}");
                    continue;
                }

                var imageUrl = await _imageStorage.SaveImageAsync(file, category);

                responses.Add(new ImageUploadResponse
                {
                    Url = imageUrl,
                    FileName = file.FileName,
                    Size = file.Length,
                    Category = category.ToString().ToLower()
                });

                _logger.LogInformation("Image uploaded: {FileName}", file.FileName);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error uploading {FileName}", file.FileName);
                errors.Add($"{file.FileName}: Upload failed");
            }
        }

        return Ok(new MultipleImageUploadResponse
        {
            Images = responses,
            Errors = errors,
            TotalUploaded = responses.Count,
            TotalFailed = errors.Count
        });
    }

    /// <summary>
    /// Видалити зображення за Id
    /// </summary>
    [Authorize(Roles = "Admin")]
    [HttpDelete("{id}")]
    public async Task<ActionResult> Delete(Guid id)
    {
        try
        {
            var deleted = await _imageStorage.DeleteImageAsync(id);

            if (!deleted)
                return NotFound(new { message = "Image not found" });

            _logger.LogInformation("Image deleted: Id={Id}", id);

            return Ok(new { message = "Image deleted successfully" });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error deleting image: Id={Id}", id);
            return StatusCode(500, new { message = "Error deleting image" });
        }
    }

    /// <summary>
    /// Отримати список всіх зображень
    /// </summary>
    [Authorize]
    [HttpGet("list")]
    public async Task<ActionResult<ImageListResponse>> GetList(
        [FromQuery] ImageCategory? category = null,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 50)
    {
        try
        {
            if (pageSize > 100)
                pageSize = 100;

            var images = await _imageStorage.GetImagesAsync(category, page, pageSize);

            return Ok(images);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting image list");
            return StatusCode(500, new { message = "Error getting image list" });
        }
    }

    /// <summary>
    /// Отримати інформацію про зображення за Id
    /// </summary>
    [HttpGet("info/{id}")]
    public async Task<ActionResult<ImageInfo>> GetInfo(Guid id)
    {
        try
        {
            var info = await _imageStorage.GetImageInfoAsync(id);

            if (info == null)
                return NotFound(new { message = "Image not found" });

            return Ok(info);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting image info: Id={Id}", id);
            return StatusCode(500, new { message = "Error getting image info" });
        }
    }

    /// <summary>
    /// Отримати файл зображення за Id
    /// </summary>
    [HttpGet("{id}")]
    [AllowAnonymous]
    public async Task<ActionResult> GetImage(Guid id)
    {
        try
        {
            var image = await _imageStorage.GetImageByIdAsync(id);

            if (image == null)
                return NotFound();

            // Вміст за цим Id ніколи не змінюється, тож браузер може кешувати його назавжди
            Response.Headers.CacheControl = "public, max-age=31536000, immutable";
            return File(image.Data, image.ContentType);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving image: Id={Id}", id);
            return StatusCode(500);
        }
    }

    // Приватний метод валідації
    private ImageValidationResult ValidateImage(IFormFile file)
    {
        if (file.Length == 0)
            return new ImageValidationResult { IsValid = false, Error = "File is empty" };

        if (file.Length > 10_485_760) // 10 MB
            return new ImageValidationResult { IsValid = false, Error = "File size exceeds 10 MB" };

        var allowedExtensions = new[] { ".jpg", ".jpeg", ".png", ".gif", ".webp" };
        var extension = Path.GetExtension(file.FileName).ToLowerInvariant();

        if (!allowedExtensions.Contains(extension))
            return new ImageValidationResult
            {
                IsValid = false,
                Error = $"Invalid file type. Allowed: {string.Join(", ", allowedExtensions)}"
            };

        var allowedMimeTypes = new[]
        {
            "image/jpeg",
            "image/png",
            "image/gif",
            "image/webp"
        };

        if (!allowedMimeTypes.Contains(file.ContentType.ToLowerInvariant()))
            return new ImageValidationResult
            {
                IsValid = false,
                Error = "Invalid MIME type"
            };

        return new ImageValidationResult { IsValid = true };
    }
}