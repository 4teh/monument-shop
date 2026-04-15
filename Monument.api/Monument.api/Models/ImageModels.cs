using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

namespace Monument.api.Models
{
    public class ImageDocument
    {
        [BsonId]
        [BsonRepresentation(BsonType.String)]
        public Guid Id { get; set; } = Guid.NewGuid();

        [BsonElement("fileName")]
        public string FileName { get; set; } = string.Empty;

        [BsonElement("contentType")]
        public string ContentType { get; set; } = string.Empty;

        [BsonElement("data")]
        public byte[] Data { get; set; } = Array.Empty<byte>();

        [BsonElement("category")]
        public string Category { get; set; } = "other";

        [BsonElement("size")]
        public long Size { get; set; }

        [BsonElement("createdAt")]
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }

    public enum ImageCategory
    {
        Products,       // Зображення продуктів
        Materials,      // Зображення матеріалів
        Categories,     // Іконки категорій
        Gallery,        // Галерея робіт
        Other           // Інші зображення
    }

    public class ImageUploadResponse
    {
        public string Url { get; set; } = string.Empty;
        public string FileName { get; set; } = string.Empty;
        public long Size { get; set; }
        public string Category { get; set; } = string.Empty;
    }

    public class MultipleImageUploadResponse
    {
        public List<ImageUploadResponse> Images { get; set; } = new();
        public List<string> Errors { get; set; } = new();
        public int TotalUploaded { get; set; }
        public int TotalFailed { get; set; }
    }

    public class ImageListResponse
    {
        public List<ImageInfo> Images { get; set; } = new();
        public int TotalCount { get; set; }
        public int Page { get; set; }
        public int PageSize { get; set; }
    }

    public class ImageInfo
    {
        public string Url { get; set; } = string.Empty;
        public string FileName { get; set; } = string.Empty;
        public long Size { get; set; }
        public DateTime CreatedAt { get; set; }
        public string Category { get; set; } = string.Empty;
    }

    public class ImageValidationResult
    {
        public bool IsValid { get; set; }
        public string Error { get; set; } = string.Empty;
    }
}
