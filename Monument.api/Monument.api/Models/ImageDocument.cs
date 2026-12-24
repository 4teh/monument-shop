namespace Monument.Api.Models;

public class ImageDocument
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string FileName { get; set; } = string.Empty;
    public string ContentType { get; set; } = string.Empty;
    public byte[] Data { get; set; } = [];
    public string Category { get; set; } = "other";
    public long Size { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    /// <summary>Set for a file of an order's conversation: only its customer and the staff may open it.</summary>
    public Guid? OrderId { get; set; }
}

public enum ImageCategory
{
    Products,
    Materials,
    Categories,
    Gallery,
    Other,
    Orders
}
