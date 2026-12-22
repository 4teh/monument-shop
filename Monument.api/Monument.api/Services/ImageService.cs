using MongoDB.Driver;
using Monument.Api.Contracts;
using Monument.Api.Data;
using Monument.Api.Models;

namespace Monument.Api.Services;

public class ImageService(MongoContext db)
{
    public const long MaxFileSize = 10 * 1024 * 1024;

    private const string UrlPrefix = "/api/images/";
    private static readonly string[] AllowedContentTypes = ["image/jpeg", "image/png", "image/gif", "image/webp"];

    public Task<ImageDocument?> FindAsync(Guid id) =>
        db.Images.Find(i => i.Id == id).FirstOrDefaultAsync()!;

    public async Task<ImageUploadResult> SaveAsync(IEnumerable<IFormFile> files, ImageCategory category)
    {
        var result = new ImageUploadResult([], []);

        foreach (var file in files)
        {
            if (Validate(file) is { } error)
                result.Errors.Add($"{file.FileName}: {error}");
            else
                result.Images.Add(await SaveAsync(file, category));
        }

        return result;
    }

    /// <summary>Deletes stored images by URL. External links and bundled demo images are skipped.</summary>
    public async Task DeleteAsync(IEnumerable<string> urls)
    {
        var ids = urls
            .Where(url => url.StartsWith(UrlPrefix, StringComparison.Ordinal))
            .Select(url => Guid.TryParse(url[UrlPrefix.Length..], out var id) ? id : Guid.Empty)
            .Where(id => id != Guid.Empty)
            .ToList();

        if (ids.Count > 0)
            await db.Images.DeleteManyAsync(i => ids.Contains(i.Id));
    }

    private async Task<UploadedImage> SaveAsync(IFormFile file, ImageCategory category)
    {
        using var stream = new MemoryStream();
        await file.CopyToAsync(stream);

        var image = new ImageDocument
        {
            FileName = file.FileName,
            ContentType = file.ContentType,
            Data = stream.ToArray(),
            Category = category.ToString().ToLowerInvariant(),
            Size = file.Length
        };
        await db.Images.InsertOneAsync(image);

        return new UploadedImage(UrlPrefix + image.Id, image.FileName, image.Size);
    }

    private static string? Validate(IFormFile file)
    {
        if (file.Length == 0)
            return "файл порожній";
        if (file.Length > MaxFileSize)
            return "файл більший за 10 МБ";
        if (!AllowedContentTypes.Contains(file.ContentType, StringComparer.OrdinalIgnoreCase))
            return "підтримуються лише JPEG, PNG, GIF і WebP";
        return null;
    }
}
