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
}

public enum ImageCategory
{
    Products,
    Materials,
    Categories,
    Gallery,
    Other
}
