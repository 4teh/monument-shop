using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using MongoDB.Driver;
using Monument.Api.Contracts;
using Monument.Api.Models;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using System.Text.Json.Serialization;

[assembly: AssemblyFixture(typeof(Monument.Api.Tests.ApiFixture))]

namespace Monument.Api.Tests;

/// <summary>Runs the API against a real MongoDB, in a database that is dropped afterwards.</summary>
public sealed class ApiFixture : WebApplicationFactory<Program>, IAsyncLifetime
{
    public const string AdminPassword = "test-password";

    public static readonly JsonSerializerOptions Json = new(JsonSerializerDefaults.Web)
    {
        Converters = { new JsonStringEnumConverter(JsonNamingPolicy.CamelCase) }
    };

    private readonly string _connectionString =
        Environment.GetEnvironmentVariable("MongoDb__ConnectionString") ?? "mongodb://localhost:27017";
    private readonly string _databaseName = $"MonumentTests_{Guid.NewGuid():N}";

    public HttpClient Visitor { get; private set; } = null!;
    public HttpClient Admin { get; private set; } = null!;

    public async ValueTask InitializeAsync()
    {
        Visitor = CreateClient();
        Admin = await LoginAsync("admin", AdminPassword);
    }

    public async Task<HttpClient> LoginAsync(string username, string password)
    {
        var response = await Visitor.PostAsJsonAsync("/api/auth/login", new LoginRequest(username, password));
        response.EnsureSuccessStatusCode();
        var login = await response.Content.ReadFromJsonAsync<LoginResponse>(Json);

        var client = CreateClient();
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", login!.Token);
        return client;
    }

    public async Task<UserProfile> CreateManagerAsync(string username, string password)
    {
        var response = await Admin.PostAsJsonAsync("/api/auth/users", new RegisterRequest(username, password), Json);
        response.EnsureSuccessStatusCode();
        return (await response.Content.ReadFromJsonAsync<UserProfile>(Json))!;
    }

    public async Task<CategoryResponse> CreateCategoryAsync()
    {
        var response = await Admin.PostAsJsonAsync("/api/categories", new CategoryRequest { Name = "Стели" });
        return (await response.Content.ReadFromJsonAsync<CategoryResponse>(Json))!;
    }

    public async Task<ProductResponse> CreateProductAsync(decimal price = 1000, Guid? categoryId = null, List<string>? images = null)
    {
        var request = new ProductRequest
        {
            Name = "Стела",
            Price = price,
            CategoryId = categoryId ?? (await CreateCategoryAsync()).Id,
            Images = images ?? []
        };
        var response = await Admin.PostAsJsonAsync("/api/products", request);
        response.EnsureSuccessStatusCode();
        return (await response.Content.ReadFromJsonAsync<ProductResponse>(Json))!;
    }

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.UseEnvironment("Production");
        builder.UseSetting("MongoDb:ConnectionString", _connectionString);
        builder.UseSetting("MongoDb:DatabaseName", _databaseName);
        builder.UseSetting("Admin:Password", AdminPassword);
        builder.UseSetting("Payments:Provider", "Fake");

        // All tests come from one address.
        builder.UseSetting("RateLimits:Passwords", "1000");
        builder.UseSetting("RateLimits:PublicForms", "1000");
    }

    public override async ValueTask DisposeAsync()
    {
        await base.DisposeAsync();
        await new MongoClient(_connectionString).DropDatabaseAsync(_databaseName);
    }
}
