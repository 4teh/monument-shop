using MongoDB.Bson.Serialization.Attributes;

namespace Monument.Api.Models;

/// <summary>Created at the first sign in of a phone. Signing out raises the version and ends every session of the phone.</summary>
public class CustomerAccount
{
    [BsonId]
    public string Phone { get; set; } = string.Empty;
    public int TokenVersion { get; set; }
}
