using MongoDB.Driver;
using Monument.Api.Models;
using System.Security.Cryptography;

namespace Monument.Api.Data;

/// <summary>Creates indexes and fills empty collections. Existing data is never changed.</summary>
public class DatabaseSeeder(
    MongoContext db,
    IConfiguration configuration,
    IHostEnvironment environment,
    ILogger<DatabaseSeeder> logger)
{
    private const string AdminUsername = "admin";
    private const string DevelopmentPassword = "admin123";

    public async Task SeedAsync()
    {
        await db.CreateIndexesAsync();
        await SeedAdminAsync();
        await SeedAsync(db.Categories, SeedData.Categories());
        await SeedAsync(db.Materials, SeedData.Materials());
        await SeedAsync(db.SiteSettings, [SeedData.Settings()]);

        if (configuration.GetValue<bool>("Seed:DemoCatalog"))
            await SeedAsync(db.Products, await BuildDemoProductsAsync());
    }

    private async Task SeedAsync<T>(IMongoCollection<T> collection, List<T> items)
    {
        if (items.Count == 0 || await IsNotEmptyAsync(collection))
            return;

        await collection.InsertManyAsync(items);
        logger.LogInformation("Seeded {Count} documents into {Collection}",
            items.Count, collection.CollectionNamespace.CollectionName);
    }

    private static Task<bool> IsNotEmptyAsync<T>(IMongoCollection<T> collection) =>
        collection.Find(FilterDefinition<T>.Empty).AnyAsync();

    private async Task SeedAdminAsync()
    {
        if (await IsNotEmptyAsync(db.Users))
        {
            await WarnAboutDevelopmentPasswordAsync();
            return;
        }

        var configuredPassword = configuration["Admin:Password"];
        var isConfigured = !string.IsNullOrWhiteSpace(configuredPassword);
        var password = isConfigured ? configuredPassword!
            : environment.IsDevelopment() ? DevelopmentPassword
            : Convert.ToHexStringLower(RandomNumberGenerator.GetBytes(8));

        await db.Users.InsertOneAsync(new User
        {
            Username = AdminUsername,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(password),
            Role = UserRole.Admin
        });

        if (isConfigured)
            logger.LogInformation("Created user '{Username}' with the password from Admin__Password", AdminUsername);
        else
            logger.LogWarning("Created user '{Username}' with password '{Password}'. Change it after the first login",
                AdminUsername, password);
    }

    private async Task WarnAboutDevelopmentPasswordAsync()
    {
        if (environment.IsDevelopment())
            return;

        var admin = await db.Users.Find(u => u.Username == AdminUsername).FirstOrDefaultAsync();
        if (admin != null && BCrypt.Net.BCrypt.Verify(DevelopmentPassword, admin.PasswordHash))
            logger.LogCritical("User '{Username}' still has the publicly known development password", AdminUsername);
    }

    private async Task<List<Product>> BuildDemoProductsAsync()
    {
        var categories = await db.Categories.Find(FilterDefinition<Category>.Empty).ToListAsync();
        var materials = await db.Materials.Find(FilterDefinition<Material>.Empty).ToListAsync();

        // The catalog shows the newest first, so each next product is a bit older.
        var now = DateTime.UtcNow;
        return (
            from demo in DemoCatalog.Items
            join category in categories on demo.Category equals category.Name
            select new Product
            {
                Name = demo.Name,
                CategoryId = category.Id,
                MaterialIds = materials.Where(m => m.Name == demo.Material).Select(m => m.Id).ToList(),
                Price = demo.Price,
                Description = demo.Description,
                FullDescription = demo.FullDescription,
                Images = [$"/demo/{demo.Image}.svg"],
                Specifications =
                [
                    $"Розміри: {demo.Size}",
                    $"Матеріал: {demo.Material}",
                    $"Термін виготовлення: {demo.LeadTime}"
                ]
            }).Select((product, index) =>
            {
                product.CreatedAt = now.AddSeconds(-index);
                return product;
            }).ToList();
    }
}
