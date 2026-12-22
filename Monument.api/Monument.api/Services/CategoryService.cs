using Microsoft.AspNetCore.SignalR;
using MongoDB.Driver;
using Monument.Api.Contracts;
using Monument.Api.Data;
using Monument.Api.Infrastructure;
using Monument.Api.Models;

namespace Monument.Api.Services;

public class CategoryService(MongoContext db, IHubContext<DataSyncHub, IDataSyncClient> hub)
{
    public Task<List<Category>> GetAllAsync() =>
        db.Categories.Find(FilterDefinition<Category>.Empty).ToListAsync();

    public Task<Category?> FindAsync(Guid id) =>
        db.Categories.Find(c => c.Id == id).FirstOrDefaultAsync()!;

    public async Task<Category> CreateAsync(CategoryRequest request)
    {
        var category = new Category
        {
            Name = request.Name.Trim(),
            Icon = request.Icon,
            IsVisible = request.IsVisible
        };

        await db.Categories.InsertOneAsync(category);
        await hub.Clients.All.CategoriesChanged();
        return category;
    }

    public async Task<Category?> UpdateAsync(Guid id, CategoryRequest request)
    {
        var category = await db.Categories.FindOneAndUpdateAsync<Category>(
            c => c.Id == id,
            Builders<Category>.Update
                .Set(c => c.Name, request.Name.Trim())
                .Set(c => c.Icon, request.Icon)
                .Set(c => c.IsVisible, request.IsVisible),
            new() { ReturnDocument = ReturnDocument.After });

        if (category != null)
            await hub.Clients.All.CategoriesChanged();
        return category;
    }

    public async Task<bool> DeleteAsync(Guid id)
    {
        var category = await FindAsync(id);
        if (category == null)
            return false;
        if (category.IsSystem == true)
            throw new BusinessRuleException("Системну категорію не можна видалити");

        await MoveProductsToSystemCategoryAsync(id);
        await db.Categories.DeleteOneAsync(c => c.Id == id);
        await hub.Clients.All.CategoriesChanged();
        return true;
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
