using MongoDB.Driver;
using Monument.Api.Contracts;
using Monument.Api.Data;
using Monument.Api.Infrastructure;
using Monument.Api.Models;

namespace Monument.Api.Services;

/// <summary>An uploaded file, independent of how it was sent.</summary>
public record ImageFile(string Name, long Size, Stream Content);

public class ImageService(MongoContext db)
{
    public const long MaxFileSize = 10 * 1024 * 1024;

    private const string UrlPrefix = "/api/images/";

    /// <summary>Only images of the site: files of orders are not public.</summary>
    public Task<ImageDocument?> FindAsync(Guid id, CancellationToken cancellationToken) =>
        db.Images.Find(i => i.Id == id && i.OrderId == null).FirstOrDefaultAsync(cancellationToken)!;

    public Task<ImageDocument?> FindOrderFileAsync(Guid orderId, Guid id, CancellationToken cancellationToken) =>
        db.Images.Find(i => i.Id == id && i.OrderId == orderId).FirstOrDefaultAsync(cancellationToken)!;

    public Task<long> CountOrderFilesAsync(Guid orderId) => db.Images.CountDocumentsAsync(i => i.OrderId == orderId);

    /// <returns>The files saved, or the reason the first bad file was refused: then nothing is saved.</returns>
    public async Task<(List<MessageFile> Files, string? Error)> SaveOrderFilesAsync(Guid orderId, IEnumerable<ImageFile> files)
    {
        var images = new List<ImageDocument>();
        foreach (var file in files)
        {
            var (image, error) = await ReadAsync(file, ImageCategory.Orders);
            if (image == null)
                return ([], $"{file.Name}: {error}");

            image.OrderId = orderId;
            images.Add(image);
        }

        await db.Images.InsertManyAsync(images);
        return (images.ConvertAll(i => new MessageFile { Id = i.Id, FileName = i.FileName }), null);
    }

    public Task DeleteOrderFilesAsync(Guid orderId, IEnumerable<Guid>? ids = null)
    {
        var filter = Builders<ImageDocument>.Filter.Where(i => i.OrderId == orderId);
        if (ids != null)
            filter &= Builders<ImageDocument>.Filter.In(i => i.Id, ids);
        return db.Images.DeleteManyAsync(filter);
    }

    public async Task<ImageUploadResult> SaveAsync(IEnumerable<ImageFile> files, ImageCategory category)
    {
        var result = new ImageUploadResult([], []);

        foreach (var file in files)
        {
            var (image, error) = await ReadAsync(file, category);
            if (image == null)
            {
                result.Errors.Add($"{file.Name}: {error}");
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

        var ids = ReadIds(candidates.Except(usedUrls));

        if (ids.Count > 0)
            await db.Images.DeleteManyAsync(i => ids.Contains(i.Id));
    }

    /// <summary>Deletes images uploaded before the given time that nothing uses: the form was closed without saving.</summary>
    public async Task<long> DeleteAbandonedAsync(DateTime uploadedBefore, CancellationToken cancellationToken)
    {
        // Before the links are read: an image attached in between is then in the links.
        // Files of orders belong to their conversation, not to the catalog.
        var old = await db.Images.Find(i => i.CreatedAt < uploadedBefore && i.OrderId == null).Project(i => i.Id).ToListAsync(cancellationToken);
        if (old.Count == 0)
            return 0;

        var productUrls = await db.Products.Find(FilterDefinition<Product>.Empty).Project(p => p.Images).ToListAsync(cancellationToken);
        var materials = await db.Materials.Find(FilterDefinition<Material>.Empty).ToListAsync(cancellationToken);
        var used = ReadIds(productUrls.SelectMany(urls => urls).Concat(materials.SelectMany(m => new[] { m.ImageUrl, m.IconUrl })));

        var abandoned = old.Except(used).ToList();
        if (abandoned.Count == 0)
            return 0;

        var result = await db.Images.DeleteManyAsync(i => abandoned.Contains(i.Id), cancellationToken);
        return result.DeletedCount;
    }

    // Links to stored images can also be saved with the address of the site.
    private static List<Guid> ReadIds(IEnumerable<string> urls) => urls
        .Select(url => url.Split(UrlPrefix))
        .Select(parts => parts.Length == 2 && Guid.TryParse(parts[1], out var id) ? id : Guid.Empty)
        .Where(id => id != Guid.Empty)
        .ToList();

    private static async Task<(ImageDocument? Image, string? Error)> ReadAsync(ImageFile file, ImageCategory category)
    {
        if (file.Size > MaxFileSize)
            return (null, "файл більший за 10 МБ");

        using var stream = new MemoryStream();
        await file.Content.CopyToAsync(stream);
        var data = stream.ToArray();

        if (ImageFormat.Detect(data) is not { } contentType)
            return (null, "підтримуються лише JPEG, PNG, GIF і WebP");

        return (new ImageDocument
        {
            FileName = file.Name,
            ContentType = contentType,
            Data = data,
            Category = category.ToString().ToLowerInvariant(),
            Size = data.Length
        }, null);
    }
}
