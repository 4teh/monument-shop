using Microsoft.AspNetCore.SignalR;
using MongoDB.Driver;
using Monument.Api.Contracts;
using Monument.Api.Data;
using Monument.Api.Infrastructure;
using Monument.Api.Models;

namespace Monument.Api.Services;

public class ProductService(MongoContext db, ImageService images, IHubContext<DataSyncHub, IDataSyncClient> hub)
{
    public Task<List<Product>> GetAllAsync(Guid? categoryId) =>
        db.Products.Find(p => categoryId == null || p.CategoryId == categoryId).ToListAsync();

    public Task<Product?> FindAsync(Guid id) =>
        db.Products.Find(p => p.Id == id).FirstOrDefaultAsync()!;

    public async Task<Product> CreateAsync(ProductRequest request)
    {
        await EnsureReferencesExistAsync(request);

        var product = ToProduct(Guid.NewGuid(), request);
        await db.Products.InsertOneAsync(product);
        await hub.Clients.All.ProductsChanged();
        return product;
    }

    public async Task<Product?> UpdateAsync(Guid id, ProductRequest request)
    {
        await EnsureReferencesExistAsync(request);

        var product = ToProduct(id, request);
        var previous = await db.Products.FindOneAndReplaceAsync(p => p.Id == id, product);
        if (previous == null)
            return null;

        await images.DeleteUnusedAsync(previous.Images.Except(product.Images));
        await hub.Clients.All.ProductsChanged();
        return product;
    }

    public async Task<bool> DeleteAsync(Guid id)
    {
        var product = await db.Products.FindOneAndDeleteAsync(p => p.Id == id);
        if (product == null)
            return false;

        await images.DeleteUnusedAsync(product.Images);
        await hub.Clients.All.ProductsChanged();
        return true;
    }

    private async Task EnsureReferencesExistAsync(ProductRequest request)
    {
        if (!await db.Categories.Find(c => c.Id == request.CategoryId).AnyAsync())
            throw new BusinessRuleException("Категорію не знайдено");

        var materialIds = request.MaterialIds.Distinct().ToList();
        if (await db.Materials.CountDocumentsAsync(m => materialIds.Contains(m.Id)) != materialIds.Count)
            throw new BusinessRuleException("Деяких матеріалів уже немає");
    }

    private static Product ToProduct(Guid id, ProductRequest request) => new()
    {
        Id = id,
        Name = request.Name.Trim(),
        CategoryId = request.CategoryId,
        MaterialIds = request.MaterialIds.Distinct().ToList(),
        Price = request.Price!.Value,
        Description = request.Description,
        FullDescription = request.FullDescription,
        Images = request.Images,
        Color = request.Color,
        Specifications = request.Specifications
    };
}
