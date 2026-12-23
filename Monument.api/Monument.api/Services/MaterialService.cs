using Microsoft.AspNetCore.SignalR;
using MongoDB.Driver;
using Monument.Api.Contracts;
using Monument.Api.Data;
using Monument.Api.Infrastructure;
using Monument.Api.Models;

namespace Monument.Api.Services;

public class MaterialService(MongoContext db, ImageService images, IHubContext<DataSyncHub, IDataSyncClient> hub)
{
    public async Task<List<MaterialResponse>> GetAllAsync(CancellationToken cancellationToken)
    {
        var materials = await db.Materials.Find(FilterDefinition<Material>.Empty).ToListAsync(cancellationToken);
        return materials.ConvertAll(MaterialResponse.From);
    }

    public async Task<MaterialResponse?> FindAsync(Guid id, CancellationToken cancellationToken)
    {
        var material = await db.Materials.Find(m => m.Id == id).FirstOrDefaultAsync(cancellationToken);
        return material == null ? null : MaterialResponse.From(material);
    }

    public async Task<MaterialResponse> CreateAsync(MaterialRequest request)
    {
        var material = ToMaterial(Guid.NewGuid(), request);
        await db.Materials.InsertOneAsync(material);
        await hub.Clients.All.MaterialsChanged();
        return MaterialResponse.From(material);
    }

    public async Task<MaterialResponse?> UpdateAsync(Guid id, MaterialRequest request)
    {
        var material = ToMaterial(id, request);
        var previous = await db.Materials.FindOneAndReplaceAsync(m => m.Id == id, material);
        if (previous == null)
            return null;

        if (previous.ImageUrl != material.ImageUrl)
            await images.DeleteUnusedAsync([previous.ImageUrl]);
        await hub.Clients.All.MaterialsChanged();
        return MaterialResponse.From(material);
    }

    public async Task<bool> DeleteAsync(Guid id)
    {
        var material = await db.Materials.FindOneAndDeleteAsync(m => m.Id == id);
        if (material == null)
            return false;

        await db.Products.UpdateManyAsync(
            p => p.MaterialIds.Contains(id),
            Builders<Product>.Update.Pull(p => p.MaterialIds, id));
        await images.DeleteUnusedAsync([material.ImageUrl]);
        await hub.Clients.All.MaterialsChanged();
        await hub.Clients.All.ProductsChanged();
        return true;
    }

    private static Material ToMaterial(Guid id, MaterialRequest request) => new()
    {
        Id = id,
        Name = request.Name.Trim(),
        Description = request.Description,
        ImageUrl = request.ImageUrl,
        IconUrl = request.IconUrl
    };
}
