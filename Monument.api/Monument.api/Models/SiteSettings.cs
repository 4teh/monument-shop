using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

namespace Monument.api.Models
{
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
}
