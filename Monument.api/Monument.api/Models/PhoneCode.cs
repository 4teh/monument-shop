using MongoDB.Bson.Serialization.Attributes;

namespace Monument.Api.Models;

/// <summary>The last code sent to a phone. The document is kept for a day to count the messages.</summary>
public class PhoneCode
{
    [BsonId]
    public string Phone { get; set; } = string.Empty;
    public string CodeHash { get; set; } = string.Empty;
    public DateTime SentAt { get; set; }
    public DateTime ExpiresAt { get; set; }
    public int AttemptsLeft { get; set; }
    public int SentCount { get; set; }
    public DateTime DeleteAt { get; set; }
}
