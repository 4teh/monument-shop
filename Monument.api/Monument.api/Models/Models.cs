using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

namespace Monument.api.Models
{
    public class Category
    {
        [BsonId]
        [BsonRepresentation(BsonType.String)]
        public Guid Id { get; set; } = Guid.NewGuid();

        [BsonElement("name")]
        public string Name { get; set; } = string.Empty;

        [BsonElement("icon")]
        public string Icon { get; set; } = string.Empty;

        [BsonElement("isVisible")]
        public bool IsVisible { get; set; } = true;

        [BsonElement("isSystem")]
        public bool? IsSystem { get; set; }
    }

    public class Material
    {
        [BsonId]
        [BsonRepresentation(BsonType.String)]
        public Guid Id { get; set; } = Guid.NewGuid();

        [BsonElement("name")]
        public string Name { get; set; } = string.Empty;

        [BsonElement("description")]
        public string Description { get; set; } = string.Empty;

        [BsonElement("imageUrl")]
        public string ImageUrl { get; set; } = string.Empty;

        [BsonElement("iconUrl")]
        public string IconUrl { get; set; } = string.Empty;
    }

    public class Product
    {
        [BsonId]
        [BsonRepresentation(BsonType.String)]
        public Guid Id { get; set; } = Guid.NewGuid();

        [BsonElement("name")]
        public string Name { get; set; } = string.Empty;

        [BsonElement("categoryId")]
        [BsonRepresentation(BsonType.String)]
        public Guid CategoryId { get; set; }

        [BsonElement("materialIds")]
        [BsonRepresentation(BsonType.String)]
        public List<Guid> MaterialIds { get; set; } = new();

        [BsonElement("price")]
        public decimal Price { get; set; }

        [BsonElement("description")]
        public string Description { get; set; } = string.Empty;

        [BsonElement("fullDescription")]
        public string FullDescription { get; set; } = string.Empty;

        [BsonElement("images")]
        public List<string> Images { get; set; } = new();

        [BsonElement("color")]
        public string? Color { get; set; }

        [BsonElement("specifications")]
        public List<string>? Specifications { get; set; }
    }

    public class Order
    {
        [BsonId]
        [BsonRepresentation(BsonType.String)]
        public Guid Id { get; set; } = Guid.NewGuid();

        [BsonElement("productId")]
        [BsonRepresentation(BsonType.String)]
        public Guid ProductId { get; set; }

        [BsonElement("productName")]
        public string ProductName { get; set; } = string.Empty;

        [BsonElement("customerName")]
        public string CustomerName { get; set; } = string.Empty;

        [BsonElement("customerPhone")]
        public string CustomerPhone { get; set; } = string.Empty;

        [BsonElement("quantity")]
        public int Quantity { get; set; }

        [BsonElement("totalPrice")]
        public decimal TotalPrice { get; set; }

        [BsonElement("date")]
        public DateTime Date { get; set; } = DateTime.UtcNow;

        [BsonElement("status")]
        public OrderStatus Status { get; set; } = OrderStatus.Pending;

        [BsonElement("completionDate")]
        public DateTime? CompletionDate { get; set; }

        [BsonElement("notes")]
        public string? Notes { get; set; }
    }

    public enum OrderStatus
    {
        Pending,
        InProgress,
        Completed,
        Cancelled
    }

    public class SiteSettings
    {
        [BsonId]
        [BsonRepresentation(BsonType.String)]
        public Guid Id { get; set; } = Guid.NewGuid();

        [BsonElement("phone")]
        public string Phone { get; set; } = string.Empty;

        [BsonElement("email")]
        public string Email { get; set; } = string.Empty;

        [BsonElement("address")]
        public string Address { get; set; } = string.Empty;

        [BsonElement("workingHoursWeekdays")]
        public string WorkingHoursWeekdays { get; set; } = string.Empty;

        [BsonElement("workingHoursWeekend")]
        public string WorkingHoursWeekend { get; set; } = string.Empty;

        [BsonElement("aboutHistory")]
        public string AboutHistory { get; set; } = string.Empty;

        [BsonElement("aboutValues")]
        public List<AboutValue> AboutValues { get; set; } = new();

        [BsonElement("aboutStats")]
        public List<AboutStat> AboutStats { get; set; } = new();

        [BsonElement("deliveryMethods")]
        public List<DeliveryMethod> DeliveryMethods { get; set; } = new();

        [BsonElement("deliveryRates")]
        public List<DeliveryRate> DeliveryRates { get; set; } = new();

        [BsonElement("deliveryNote")]
        public string DeliveryNote { get; set; } = string.Empty;
    }

    public class AboutValue
    {
        [BsonElement("icon")]
        public string Icon { get; set; } = string.Empty;

        [BsonElement("title")]
        public string Title { get; set; } = string.Empty;

        [BsonElement("description")]
        public string Description { get; set; } = string.Empty;
    }

    public class AboutStat
    {
        [BsonElement("value")]
        public string Value { get; set; } = string.Empty;

        [BsonElement("label")]
        public string Label { get; set; } = string.Empty;
    }

    public class DeliveryMethod
    {
        [BsonElement("icon")]
        public string Icon { get; set; } = string.Empty;

        [BsonElement("title")]
        public string Title { get; set; } = string.Empty;

        [BsonElement("description")]
        public string Description { get; set; } = string.Empty;

        [BsonElement("features")]
        public string Features { get; set; } = string.Empty;
    }

    public class DeliveryRate
    {
        [BsonElement("region")]
        public string Region { get; set; } = string.Empty;

        [BsonElement("price")]
        public string Price { get; set; } = string.Empty;

        [BsonElement("time")]
        public string Time { get; set; } = string.Empty;
    }

    public class ContactMessage
    {
        [BsonId]
        [BsonRepresentation(BsonType.String)]
        public Guid Id { get; set; } = Guid.NewGuid();

        [BsonElement("name")]
        public string Name { get; set; } = string.Empty;

        [BsonElement("email")]
        public string Email { get; set; } = string.Empty;

        [BsonElement("phone")]
        public string Phone { get; set; } = string.Empty;

        [BsonElement("message")]
        public string Message { get; set; } = string.Empty;

        [BsonElement("createdAt")]
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        [BsonElement("isRead")]
        public bool IsRead { get; set; } = false;

        [BsonElement("repliedAt")]
        public DateTime? RepliedAt { get; set; }

        [BsonElement("notes")]
        public string? Notes { get; set; }
    }
}
