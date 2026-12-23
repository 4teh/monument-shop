using System.ComponentModel.DataAnnotations;

namespace Monument.Api.Contracts;

public class CategoryRequest
{
    [Required, StringLength(100)]
    public string Name { get; set; } = string.Empty;

    [StringLength(100)]
    public string Icon { get; set; } = string.Empty;
    public bool IsVisible { get; set; } = true;
}

public class MaterialRequest
{
    [Required, StringLength(100)]
    public string Name { get; set; } = string.Empty;

    [StringLength(2000)]
    public string Description { get; set; } = string.Empty;

    [StringLength(500)]
    public string ImageUrl { get; set; } = string.Empty;

    [StringLength(500)]
    public string IconUrl { get; set; } = string.Empty;
}

public class ProductRequest
{
    [Required, StringLength(200)]
    public string Name { get; set; } = string.Empty;

    public Guid CategoryId { get; set; }

    [MaxLength(50)]
    public List<Guid> MaterialIds { get; set; } = [];

    // Nullable, so that a request without a price is an error and not a free product.
    [Required, Range(0, 100_000_000)]
    public decimal? Price { get; set; }

    [StringLength(1000)]
    public string Description { get; set; } = string.Empty;

    [StringLength(10_000)]
    public string FullDescription { get; set; } = string.Empty;

    [MaxLength(50)]
    public List<string> Images { get; set; } = [];

    [StringLength(100)]
    public string? Color { get; set; }

    [MaxLength(50)]
    public List<string>? Specifications { get; set; }
}

public class ProductQuery : PageQuery
{
    public Guid? CategoryId { get; set; }
    public Guid? MaterialId { get; set; }

    [Range(0, 100_000_000)]
    public decimal? MinPrice { get; set; }

    [Range(0, 100_000_000)]
    public decimal? MaxPrice { get; set; }

    /// <summary>Part of the name, in any case.</summary>
    [StringLength(100)]
    public string? Search { get; set; }

    public ProductSort Sort { get; set; } = ProductSort.Newest;

    /// <summary>Skips products of hidden categories, as the catalog does.</summary>
    public bool VisibleOnly { get; set; }

    /// <summary>Only these products, for the cart.</summary>
    [MaxLength(100)]
    public List<Guid>? Ids { get; set; }
}

public enum ProductSort
{
    Newest,
    PriceAsc,
    PriceDesc,
    Name
}
