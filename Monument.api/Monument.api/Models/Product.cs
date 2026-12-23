namespace Monument.Api.Models;

public class Product
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string Name { get; set; } = string.Empty;
    public Guid CategoryId { get; set; }
    public List<Guid> MaterialIds { get; set; } = [];
    public decimal Price { get; set; }
    public string Description { get; set; } = string.Empty;
    public string FullDescription { get; set; } = string.Empty;
    public List<string> Images { get; set; } = [];
    public string? Color { get; set; }
    public List<string>? Specifications { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
