using MongoDB.Driver;
using Monument.api.Models;
using Monument.Api.Controllers;

namespace Monument.api.Services;

/// <summary>
/// Сервіс для зберігання та управління зображеннями у MongoDB
/// </summary>
public class ImageStorageService
{
    private readonly IMongoCollection<ImageDocument> _images;
    private readonly ILogger<ImageStorageService> _logger;

    public ImageStorageService(
        MongoDbService mongoDb,
        ILogger<ImageStorageService> logger)
    {
        _images = mongoDb.Images;
        _logger = logger;
    }

    /// <summary>
    /// Зберегти зображення у MongoDB
    /// </summary>
    public async Task<string> SaveImageAsync(IFormFile file, ImageCategory category)
    {
        using var memoryStream = new MemoryStream();
        await file.CopyToAsync(memoryStream);
        var data = memoryStream.ToArray();

        var image = new ImageDocument
        {
            Id = Guid.NewGuid(),
            FileName = file.FileName,
            ContentType = file.ContentType,
            Data = data,
            Category = category.ToString().ToLower(),
            Size = file.Length,
            CreatedAt = DateTime.UtcNow
        };

        await _images.InsertOneAsync(image);

        _logger.LogInformation(
            "Image saved to MongoDB: Id={Id}, FileName={FileName}, Category={Category}, Size={Size}",
            image.Id, image.FileName, image.Category, image.Size);

        // Повертаємо URL для доступу до зображення через API
        return $"/api/images/{image.Id}";
    }

    /// <summary>
    /// Видалити зображення за Id
    /// </summary>
    public async Task<bool> DeleteImageAsync(Guid id)
    {
        var result = await _images.DeleteOneAsync(i => i.Id == id);

        if (result.DeletedCount > 0)
        {
            _logger.LogInformation("Image deleted: Id={Id}", id);
            return true;
        }

        _logger.LogWarning("Image not found for deletion: Id={Id}", id);
        return false;
    }

    /// <summary>
    /// Отримати список зображень з пагінацією та фільтрацією за категорією
    /// </summary>
    public async Task<ImageListResponse> GetImagesAsync(
        ImageCategory? category,
        int page,
        int pageSize)
    {
        var filterBuilder = Builders<ImageDocument>.Filter;
        var filter = filterBuilder.Empty;

        if (category.HasValue)
        {
            filter = filterBuilder.Eq(i => i.Category, category.Value.ToString().ToLower());
        }

        var totalCount = await _images.CountDocumentsAsync(filter);

        var images = await _images.Find(filter)
            .SortByDescending(i => i.CreatedAt)
            .Skip((page - 1) * pageSize)
            .Limit(pageSize)
            .ToListAsync();

        var imageInfos = images.Select(i => new ImageInfo
        {
            Url = $"/api/images/{i.Id}",
            FileName = i.FileName,
            Size = i.Size,
            CreatedAt = i.CreatedAt,
            Category = i.Category
        }).ToList();

        return new ImageListResponse
        {
            Images = imageInfos,
            TotalCount = (int)totalCount,
            Page = page,
            PageSize = pageSize
        };
    }

    /// <summary>
    /// Отримати інформацію про зображення за Id
    /// </summary>
    public async Task<ImageInfo?> GetImageInfoAsync(Guid id)
    {
        var image = await _images.Find(i => i.Id == id).FirstOrDefaultAsync();

        if (image == null)
            return null;

        return new ImageInfo
        {
            Url = $"/api/images/{image.Id}",
            FileName = image.FileName,
            Size = image.Size,
            CreatedAt = image.CreatedAt,
            Category = image.Category
        };
    }

    /// <summary>
    /// Отримати повний документ зображення (для віддачі файлу)
    /// </summary>
    public async Task<ImageDocument?> GetImageByIdAsync(Guid id)
    {
        return await _images.Find(i => i.Id == id).FirstOrDefaultAsync();
    }
}