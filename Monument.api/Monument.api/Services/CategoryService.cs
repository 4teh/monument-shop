using Microsoft.AspNetCore.SignalR;
using MongoDB.Driver;
using MongoDB.Driver.Linq;
using Monument.Api.Contracts;
using Monument.Api.Data;
using Monument.Api.Infrastructure;
using Monument.Api.Models;

namespace Monument.Api.Services;

public class CategoryService(MongoContext db, IHubContext<DataSyncHub, IDataSyncClient> hub)
{
    public async Task<List<CategoryResponse>> GetAllAsync(CancellationToken cancellationToken)
    {
        var categories = await db.Categories.Find(FilterDefinition<Category>.Empty).ToListAsync(cancellationToken);
        var counts = await db.Products.AsQueryable()
            .GroupBy(p => p.CategoryId)
            .Select(g => new { CategoryId = g.Key, Count = g.Count() })
            .ToListAsync(cancellationToken);
        var countById = counts.ToDictionary(c => c.CategoryId, c => c.Count);

        return categories.ConvertAll(c => CategoryResponse.From(c, countById.GetValueOrDefault(c.Id)));
    }

    public async Task<CategoryResponse?> FindAsync(Guid id, CancellationToken cancellationToken)
    {
        var category = await db.Categories.Find(c => c.Id == id).FirstOrDefaultAsync(cancellationToken);
        return category == null ? null : await ToResponseAsync(category, cancellationToken);
    }

    public async Task<CategoryResponse> CreateAsync(CategoryRequest request)
    {
        var category = new Category
        {
            Name = request.Name.Trim(),
            Icon = request.Icon,
            IsVisible = request.IsVisible
        };

        await db.Categories.InsertOneAsync(category);
        await hub.Clients.All.CategoriesChanged();
        return CategoryResponse.From(category, productCount: 0);
    }

    public async Task<CategoryResponse?> UpdateAsync(Guid id, CategoryRequest request)
    {
        var category = await db.Categories.FindOneAndUpdateAsync<Category>(
            c => c.Id == id,
            Builders<Category>.Update
                .Set(c => c.Name, request.Name.Trim())
                .Set(c => c.Icon, request.Icon)
                .Set(c => c.IsVisible, request.IsVisible),
            new() { ReturnDocument = ReturnDocument.After });
        if (category == null)
            return null;

        await hub.Clients.All.CategoriesChanged();
        return await ToResponseAsync(category, CancellationToken.None);
    }

    public async Task<bool> DeleteAsync(Guid id)
    {
        var category = await db.Categories.Find(c => c.Id == id).FirstOrDefaultAsync();
        if (category == null)
            return false;
        if (category.IsSystem == true)
            throw new BusinessRuleException("Системну категорію не можна видалити");

        await MoveProductsToSystemCategoryAsync(id);
        await db.Categories.DeleteOneAsync(c => c.Id == id);
        await hub.Clients.All.CategoriesChanged();
        return true;
    }

    private async Task<CategoryResponse> ToResponseAsync(Category category, CancellationToken cancellationToken)
    {
        var count = await db.Products.CountDocumentsAsync(p => p.CategoryId == category.Id, cancellationToken: cancellationToken);
        return CategoryResponse.From(category, (int)count);
    }

    private async Task MoveProductsToSystemCategoryAsync(Guid categoryId)
    {
        if (!await db.Products.Find(p => p.CategoryId == categoryId).AnyAsync())
            return;

        var system = await db.Categories.Find(c => c.IsSystem == true).FirstOrDefaultAsync()
            ?? throw new BusinessRuleException("У категорії є товари, а системної категорії для них немає");

        await db.Products.UpdateManyAsync(
            p => p.CategoryId == categoryId,
            Builders<Product>.Update.Set(p => p.CategoryId, system.Id));
        await hub.Clients.All.ProductsChanged();
    }
}
