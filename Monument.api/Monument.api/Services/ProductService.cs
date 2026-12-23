using Microsoft.AspNetCore.SignalR;
using MongoDB.Driver;
using Monument.Api.Contracts;
using Monument.Api.Data;
using Monument.Api.Infrastructure;
using Monument.Api.Models;

namespace Monument.Api.Services;

public class ProductService(MongoContext db, ImageService images, IHubContext<DataSyncHub, IDataSyncClient> hub, ILogger<ProductService> logger)
{
    private static readonly FilterDefinitionBuilder<Product> Filter = Builders<Product>.Filter;

    public async Task<PagedResponse<ProductResponse>> GetPageAsync(ProductQuery query, CancellationToken cancellationToken)
    {
        var filter = Filter.Empty;
        if (query.CategoryId is { } categoryId)
            filter &= Filter.Eq(p => p.CategoryId, categoryId);
        if (query.MaterialId is { } materialId)
            filter &= Filter.AnyEq(p => p.MaterialIds, materialId);
        if (query.MinPrice is { } minPrice)
            filter &= Filter.Gte(p => p.Price, minPrice);
        if (query.MaxPrice is { } maxPrice)
            filter &= Filter.Lte(p => p.Price, maxPrice);
        if (query.Ids is { } ids)
            filter &= Filter.In(p => p.Id, ids);
        if (!string.IsNullOrWhiteSpace(query.Search))
            filter &= MongoContext.Contains<Product>(p => p.Name, query.Search);
        if (query.VisibleOnly)
        {
            var visibleIds = await db.Categories
                .Find(c => c.IsVisible && c.IsSystem != true)
                .Project(c => c.Id)
                .ToListAsync(cancellationToken);
            filter &= Filter.In(p => p.CategoryId, visibleIds);
        }

        return await db.Products
            .Find(filter, new FindOptions { Collation = MongoContext.Ukrainian })
            .Sort(SortBy(query.Sort))
            .ToPageAsync(query, ProductResponse.From, cancellationToken);
    }

    public async Task<ProductResponse?> FindAsync(Guid id, CancellationToken cancellationToken)
    {
        var product = await db.Products.Find(p => p.Id == id).FirstOrDefaultAsync(cancellationToken);
        return product == null ? null : ProductResponse.From(product);
    }

    public async Task<ProductResponse> CreateAsync(ProductRequest request)
    {
        await EnsureReferencesExistAsync(request);

        var product = new Product
        {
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
        await db.Products.InsertOneAsync(product);
        logger.LogInformation("Product {Id} created", product.Id);
        await hub.Clients.All.ProductsChanged();
        return ProductResponse.From(product);
    }

    public async Task<ProductResponse?> UpdateAsync(Guid id, ProductRequest request)
    {
        await EnsureReferencesExistAsync(request);

        var previous = await db.Products.FindOneAndUpdateAsync(
            p => p.Id == id,
            Builders<Product>.Update
                .Set(p => p.Name, request.Name.Trim())
                .Set(p => p.CategoryId, request.CategoryId)
                .Set(p => p.MaterialIds, request.MaterialIds.Distinct().ToList())
                .Set(p => p.Price, request.Price!.Value)
                .Set(p => p.Description, request.Description)
                .Set(p => p.FullDescription, request.FullDescription)
                .Set(p => p.Images, request.Images)
                .Set(p => p.Color, request.Color)
                .Set(p => p.Specifications, request.Specifications));
        if (previous == null)
            return null;

        await images.DeleteUnusedAsync(previous.Images.Except(request.Images));
        logger.LogInformation("Product {Id} updated", id);
        await hub.Clients.All.ProductsChanged();
        return await FindAsync(id, CancellationToken.None);
    }

    public async Task<bool> DeleteAsync(Guid id)
    {
        var product = await db.Products.FindOneAndDeleteAsync(p => p.Id == id);
        if (product == null)
            return false;

        await images.DeleteUnusedAsync(product.Images);
        logger.LogInformation("Product {Id} deleted", id);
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

    private static SortDefinition<Product> SortBy(ProductSort sort)
    {
        var sorts = Builders<Product>.Sort;
        var main = sort switch
        {
            ProductSort.PriceAsc => sorts.Ascending(p => p.Price),
            ProductSort.PriceDesc => sorts.Descending(p => p.Price),
            ProductSort.Name => sorts.Ascending(p => p.Name),
            _ => sorts.Descending(p => p.CreatedAt)
        };
        return main.Ascending(p => p.Id);
    }
}
