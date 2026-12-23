using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

namespace Monument.Api.Models;

public class User
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string Username { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;

    [BsonRepresentation(BsonType.String)]
    public UserRole Role { get; set; } = UserRole.Manager;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? LastLogin { get; set; }
    /// <summary>A copy is in every token. Increasing it ends all sessions of the user.</summary>
    public int TokenVersion { get; set; }

    public bool IsActive { get; set; } = true;
}

public enum UserRole
{
    Admin,
    Manager
}
