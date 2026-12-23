using Monument.Api.Models;

namespace Monument.Api.Contracts;

public record CategoryResponse(Guid Id, string Name, string Icon, bool IsVisible, bool IsSystem, int ProductCount)
{
    public static CategoryResponse From(Category category, int productCount) => new(
        category.Id, category.Name, category.Icon, category.IsVisible, category.IsSystem == true, productCount);
}

public record MaterialResponse(Guid Id, string Name, string Description, string ImageUrl, string IconUrl)
{
    public static MaterialResponse From(Material material) => new(
        material.Id, material.Name, material.Description, material.ImageUrl, material.IconUrl);
}

public record ProductResponse(
    Guid Id,
    string Name,
    Guid CategoryId,
    List<Guid> MaterialIds,
    decimal Price,
    string Description,
    string FullDescription,
    List<string> Images,
    string? Color,
    List<string>? Specifications)
{
    public static ProductResponse From(Product product) => new(
        product.Id, product.Name, product.CategoryId, product.MaterialIds, product.Price, product.Description,
        product.FullDescription, product.Images, product.Color, product.Specifications);
}
