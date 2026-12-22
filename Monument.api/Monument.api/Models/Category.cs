namespace Monument.Api.Models;

public class Category
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string Name { get; set; } = string.Empty;
    public string Icon { get; set; } = string.Empty;
    public bool IsVisible { get; set; } = true;

    /// <summary>The fallback category that takes over the products of deleted categories.</summary>
    public bool? IsSystem { get; set; }
}
