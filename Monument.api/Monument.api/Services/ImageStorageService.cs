using Monument.Api.Controllers;

namespace Monument.Api.Services;

/// <summary>
/// Сервіс для зберігання та управління зображеннями
/// </summary>
public class ImageStorageService
{
    private readonly IWebHostEnvironment _environment;
    private readonly ILogger<ImageStorageService> _logger;
    private readonly string _uploadPath;

    public ImageStorageService(
        IWebHostEnvironment environment,
        ILogger<ImageStorageService> logger)
    {
        _environment = environment;
        _logger = logger;

        // Шлях для зберігання зображень: wwwroot/uploads/images
        _uploadPath = Path.Combine(_environment.WebRootPath, "uploads", "images");

        // Створення директорії якщо не існує
        if (!Directory.Exists(_uploadPath))
        {
            Directory.CreateDirectory(_uploadPath);
            _logger.LogInformation("Created uploads directory: {Path}", _uploadPath);
        }

        // Створення піддиректорій для кожної категорії
        foreach (var category in Enum.GetValues<ImageCategory>())
        {
            var categoryPath = Path.Combine(_uploadPath, category.ToString().ToLower());
            if (!Directory.Exists(categoryPath))
            {
                Directory.CreateDirectory(categoryPath);
            }
        }
    }

    /// <summary>
    /// Зберегти зображення
    /// </summary>
    public async Task<string> SaveImageAsync(IFormFile file, ImageCategory category)
    {
        // Генерація унікального імені файлу
        var timestamp = DateTime.UtcNow.ToString("yyyyMMddHHmmss");
        var randomString = Guid.NewGuid().ToString("N").Substring(0, 8);
        var extension = Path.GetExtension(file.FileName).ToLowerInvariant();
        var fileName = $"{timestamp}_{randomString}{extension}";

        // Шлях до категорії
        var categoryPath = Path.Combine(_uploadPath, category.ToString().ToLower());
        var fullPath = Path.Combine(categoryPath, fileName);

        // Збереження файлу
        using (var stream = new FileStream(fullPath, FileMode.Create))
        {
            await file.CopyToAsync(stream);
        }

        // Повернення відносного URL
        var relativeUrl = $"/uploads/images/{category.ToString().ToLower()}/{fileName}";

        _logger.LogInformation("Saved image: {Path}", relativeUrl);

        return relativeUrl;
    }

    /// <summary>
    /// Видалити зображення
    /// </summary>
    public async Task<bool> DeleteImageAsync(string imageUrl)
    {
        try
        {
            // Конвертуємо URL в фізичний шлях
            var relativePath = imageUrl.TrimStart('/');
            var fullPath = Path.Combine(_environment.WebRootPath, relativePath);

            if (!File.Exists(fullPath))
            {
                _logger.LogWarning("Image not found for deletion: {Path}", fullPath);
                return false;
            }

            // Видалення файлу
            await Task.Run(() => File.Delete(fullPath));

            _logger.LogInformation("Deleted image: {Path}", imageUrl);

            return true;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error deleting image: {Url}", imageUrl);
            return false;
        }
    }

    /// <summary>
    /// Отримати список зображень
    /// </summary>
    public async Task<ImageListResponse> GetImagesAsync(
        ImageCategory? category,
        int page,
        int pageSize)
    {
        await Task.CompletedTask; // Для async сигнатури

        var searchPath = category.HasValue
            ? Path.Combine(_uploadPath, category.Value.ToString().ToLower())
            : _uploadPath;

        if (!Directory.Exists(searchPath))
        {
            return new ImageListResponse
            {
                Images = new List<ImageInfo>(),
                TotalCount = 0,
                Page = page,
                PageSize = pageSize
            };
        }

        // Отримання всіх зображень
        var allFiles = Directory.GetFiles(searchPath, "*.*", SearchOption.AllDirectories)
            .Where(f => IsImageFile(f))
            .OrderByDescending(f => File.GetCreationTime(f))
            .ToList();

        var totalCount = allFiles.Count;

        // Пагінація
        var pagedFiles = allFiles
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToList();

        var images = pagedFiles.Select(filePath =>
        {
            var fileInfo = new FileInfo(filePath);
            var relativePath = GetRelativeUrl(filePath);
            var categoryName = GetCategoryFromPath(filePath);

            return new ImageInfo
            {
                Url = relativePath,
                FileName = fileInfo.Name,
                Size = fileInfo.Length,
                CreatedAt = fileInfo.CreationTime,
                Category = categoryName
            };
        }).ToList();

        return new ImageListResponse
        {
            Images = images,
            TotalCount = totalCount,
            Page = page,
            PageSize = pageSize
        };
    }

    /// <summary>
    /// Отримати інформацію про зображення
    /// </summary>
    public async Task<ImageInfo?> GetImageInfoAsync(string imageUrl)
    {
        await Task.CompletedTask; // Для async сигнатури

        var relativePath = imageUrl.TrimStart('/');
        var fullPath = Path.Combine(_environment.WebRootPath, relativePath);

        if (!File.Exists(fullPath))
            return null;

        var fileInfo = new FileInfo(fullPath);
        var categoryName = GetCategoryFromPath(fullPath);

        return new ImageInfo
        {
            Url = imageUrl,
            FileName = fileInfo.Name,
            Size = fileInfo.Length,
            CreatedAt = fileInfo.CreationTime,
            Category = categoryName
        };
    }

    /// <summary>
    /// Перевірка чи файл є зображенням
    /// </summary>
    private bool IsImageFile(string filePath)
    {
        var extension = Path.GetExtension(filePath).ToLowerInvariant();
        return new[] { ".jpg", ".jpeg", ".png", ".gif", ".webp" }.Contains(extension);
    }

    /// <summary>
    /// Отримати відносний URL з фізичного шляху
    /// </summary>
    private string GetRelativeUrl(string fullPath)
    {
        var relativePath = Path.GetRelativePath(_environment.WebRootPath, fullPath);
        return "/" + relativePath.Replace("\\", "/");
    }

    /// <summary>
    /// Визначити категорію з шляху до файлу
    /// </summary>
    private string GetCategoryFromPath(string fullPath)
    {
        var parts = fullPath.Split(Path.DirectorySeparatorChar);
        var imagesIndex = Array.LastIndexOf(parts, "images");

        if (imagesIndex >= 0 && imagesIndex < parts.Length - 1)
        {
            return parts[imagesIndex + 1];
        }

        return "other";
    }
}