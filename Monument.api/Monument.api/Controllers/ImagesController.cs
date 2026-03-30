using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Monument.api.Services;
using System.ComponentModel.DataAnnotations;

namespace Monument.Api.Controllers;

/// <summary>
/// Контролер для завантаження та управління зображеннями
/// </summary>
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
            // Валідація файлу
            var validationResult = ValidateImage(file);
            if (!validationResult.IsValid)
                return BadRequest(new { message = validationResult.Error });

            // Збереження файлу
            var imageUrl = await _imageStorage.SaveImageAsync(file, category);

            _logger.LogInformation(
                "Image uploaded: {FileName}, Category: {Category}, Size: {Size} bytes",
                file.FileName, category, file.Length
            );

            return Ok(new ImageUploadResponse
            {
                Url = imageUrl,
                FileName = Path.GetFileName(imageUrl),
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
    [RequestSizeLimit(52_428_800)] // 50 MB для кількох файлів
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
                    FileName = Path.GetFileName(imageUrl),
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
    /// Видалити зображення
    /// </summary>
    [Authorize(Roles = "Admin")]
    [HttpDelete]
    public async Task<ActionResult> Delete([FromQuery][Required] string imageUrl)
    {
        try
        {
            var deleted = await _imageStorage.DeleteImageAsync(imageUrl);

            if (!deleted)
                return NotFound(new { message = "Image not found" });

            _logger.LogInformation("Image deleted: {ImageUrl}", imageUrl);

            return Ok(new { message = "Image deleted successfully" });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error deleting image: {ImageUrl}", imageUrl);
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
    /// Отримати інформацію про зображення
    /// </summary>
    [HttpGet("info")]
    public async Task<ActionResult<ImageInfo>> GetInfo([FromQuery][Required] string imageUrl)
    {
        try
        {
            var info = await _imageStorage.GetImageInfoAsync(imageUrl);

            if (info == null)
                return NotFound(new { message = "Image not found" });

            return Ok(info);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting image info: {ImageUrl}", imageUrl);
            return StatusCode(500, new { message = "Error getting image info" });
        }
    }

    /// <summary>
    /// Валідація зображення
    /// </summary>
    private ValidationResult ValidateImage(IFormFile file)
    {
        // Перевірка розміру
        if (file.Length == 0)
            return new ValidationResult { IsValid = false, Error = "File is empty" };

        if (file.Length > 10_485_760) // 10 MB
            return new ValidationResult { IsValid = false, Error = "File size exceeds 10 MB" };

        // Перевірка типу файлу
        var allowedExtensions = new[] { ".jpg", ".jpeg", ".png", ".gif", ".webp" };
        var extension = Path.GetExtension(file.FileName).ToLowerInvariant();

        if (!allowedExtensions.Contains(extension))
            return new ValidationResult
            {
                IsValid = false,
                Error = $"Invalid file type. Allowed: {string.Join(", ", allowedExtensions)}"
            };

        // Перевірка MIME типу
        var allowedMimeTypes = new[]
        {
            "image/jpeg",
            "image/png",
            "image/gif",
            "image/webp"
        };

        if (!allowedMimeTypes.Contains(file.ContentType.ToLowerInvariant()))
            return new ValidationResult
            {
                IsValid = false,
                Error = "Invalid MIME type"
            };

        return new ValidationResult { IsValid = true };
    }
}

// ============================================================================
// DTOs
// ============================================================================

public class ImageUploadResponse
{
    public string Url { get; set; } = string.Empty;
    public string FileName { get; set; } = string.Empty;
    public long Size { get; set; }
    public string Category { get; set; } = string.Empty;
}

public class MultipleImageUploadResponse
{
    public List<ImageUploadResponse> Images { get; set; } = new();
    public List<string> Errors { get; set; } = new();
    public int TotalUploaded { get; set; }
    public int TotalFailed { get; set; }
}

public class ImageListResponse
{
    public List<ImageInfo> Images { get; set; } = new();
    public int TotalCount { get; set; }
    public int Page { get; set; }
    public int PageSize { get; set; }
}

public class ImageInfo
{
    public string Url { get; set; } = string.Empty;
    public string FileName { get; set; } = string.Empty;
    public long Size { get; set; }
    public DateTime CreatedAt { get; set; }
    public string Category { get; set; } = string.Empty;
}

public class ValidationResult
{
    public bool IsValid { get; set; }
    public string Error { get; set; } = string.Empty;
}

public enum ImageCategory
{
    Products,       // Зображення продуктів
    Materials,      // Зображення матеріалів
    Categories,     // Іконки категорій
    Gallery,        // Галерея робіт
    Other           // Інші зображення
}