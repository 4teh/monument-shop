using System.ComponentModel.DataAnnotations;

namespace Monument.Api.Configuration;

public class MongoDbSettings
{
    [Required]
    public string ConnectionString { get; set; } = "mongodb://localhost:27017";

    [Required]
    public string DatabaseName { get; set; } = "MonumentDB";
}
