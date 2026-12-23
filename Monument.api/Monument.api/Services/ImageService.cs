using MongoDB.Driver;
using Monument.Api.Contracts;
using Monument.Api.Data;
using Monument.Api.Infrastructure;
using Monument.Api.Models;

namespace Monument.Api.Services;

public class ImageService(MongoContext db)
{
    public const long MaxFileSize = 10 * 1024 * 1024;

    private const string UrlPrefix = "/api/images/";

    public Task<ImageDocument?> FindAsync(Guid id, CancellationToken cancellationToken) =>
        db.Images.Find(i => i.Id == id).FirstOrDefaultAsync(cancellationToken)!;

    public async Task<ImageUploadResult> SaveAsync(IEnumerable<IFormFile> files, ImageCategory category)
    {
        var result = new ImageUploadResult([], []);

        foreach (var file in files)
        {
            var (image, error) = await ReadAsync(file, category);
            if (image == null)
            {
                result.Errors.Add($"{file.FileName}: {error}");
                continue;
            }

            await db.Images.InsertOneAsync(image);
            result.Images.Add(new UploadedImage(UrlPrefix + image.Id, image.FileName, image.Size));
        }

        return result;
    }

    /// <summary>
    /// Deletes stored images that no product or material uses any more. External links and demo images are skipped.
    /// </summary>
    public async Task DeleteUnusedAsync(IEnumerable<string> urls)
    {
        var candidates = urls.ToList();
        var products = await db.Products.Find(p => p.Images.Any(url => candidates.Contains(url))).ToListAsync();
        var materials = await db.Materials.Find(m => candidates.Contains(m.ImageUrl)).ToListAsync();
        var usedUrls = products.SelectMany(p => p.Images).Concat(materials.Select(m => m.ImageUrl));

        var ids = candidates
            .Except(usedUrls)
            .Where(url => url.StartsWith(UrlPrefix, StringComparison.Ordinal))
            .Select(url => Guid.TryParse(url[UrlPrefix.Length..], out var id) ? id : Guid.Empty)
            .Where(id => id != Guid.Empty)
            .ToList();

        if (ids.Count > 0)
            await db.Images.DeleteManyAsync(i => ids.Contains(i.Id));
    }

    private static async Task<(ImageDocument? Image, string? Error)> ReadAsync(IFormFile file, ImageCategory category)
    {
        if (file.Length > MaxFileSize)
            return (null, "файл більший за 10 МБ");

        using var stream = new MemoryStream();
        await file.CopyToAsync(stream);
        var data = stream.ToArray();

        if (ImageFormat.Detect(data) is not { } contentType)
            return (null, "підтримуються лише JPEG, PNG, GIF і WebP");

        return (new ImageDocument
        {
            FileName = file.FileName,
            ContentType = contentType,
            Data = data,
            Category = category.ToString().ToLowerInvariant(),
            Size = data.Length
        }, null);
    }
}
