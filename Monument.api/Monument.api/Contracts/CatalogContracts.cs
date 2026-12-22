using System.ComponentModel.DataAnnotations;

namespace Monument.Api.Contracts;

public class CategoryRequest
{
    [Required, StringLength(100)]
    public string Name { get; set; } = string.Empty;

    public string Icon { get; set; } = string.Empty;
    public bool IsVisible { get; set; } = true;
}

public class MaterialRequest
{
    [Required, StringLength(100)]
    public string Name { get; set; } = string.Empty;

    [StringLength(2000)]
    public string Description { get; set; } = string.Empty;

    public string ImageUrl { get; set; } = string.Empty;
    public string IconUrl { get; set; } = string.Empty;
}

public class ProductRequest
{
    [Required, StringLength(200)]
    public string Name { get; set; } = string.Empty;

    public Guid CategoryId { get; set; }
    public List<Guid> MaterialIds { get; set; } = [];

    [Range(0, 100_000_000)]
    public decimal Price { get; set; }

    public string Description { get; set; } = string.Empty;
    public string FullDescription { get; set; } = string.Empty;
    public List<string> Images { get; set; } = [];
    public string? Color { get; set; }
    public List<string>? Specifications { get; set; }
}
