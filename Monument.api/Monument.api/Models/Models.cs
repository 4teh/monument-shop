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

        // Короткий номер, за яким клієнт відстежує замовлення
        [BsonElement("number")]
        public string Number { get; set; } = string.Empty;

        [BsonElement("items")]
        public List<OrderItem> Items { get; set; } = new();

        [BsonElement("customerEmail")]
        public string? CustomerEmail { get; set; }

        [BsonElement("deliveryType")]
        [BsonRepresentation(BsonType.String)]
        public DeliveryType? DeliveryType { get; set; }

        [BsonElement("deliveryAddress")]
        public string? DeliveryAddress { get; set; }

        [BsonElement("paymentMethod")]
        [BsonRepresentation(BsonType.String)]
        public PaymentMethod? PaymentMethod { get; set; }

        [BsonElement("customerComment")]
        public string? CustomerComment { get; set; }

        // Підсумок для списків: перший товар, коротка назва і загальна кількість.
        // Повний склад замовлення зберігається в Items.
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

    public class OrderItem
    {
        [BsonElement("productId")]
        [BsonRepresentation(BsonType.String)]
        public Guid ProductId { get; set; }

        [BsonElement("productName")]
        public string ProductName { get; set; } = string.Empty;

        [BsonElement("price")]
        public decimal Price { get; set; }

        [BsonElement("quantity")]
        public int Quantity { get; set; }
    }

    public enum DeliveryType
    {
        Pickup,
        Delivery,
        DeliveryWithInstallation
    }

    public enum PaymentMethod
    {
        Cash,
        BankTransfer
    }

    public enum OrderStatus
    {
        Pending,
        InProgress,
        Completed,
        Cancelled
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
