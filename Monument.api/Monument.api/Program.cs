using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.OpenApi;
using Monument.Api.Configuration;
using Monument.Api.Controllers;
using Monument.Api.Data;
using Monument.Api.Infrastructure;
using Monument.Api.Services;
using System.Security.Cryptography;
using System.Text.Json;
using System.Text.Json.Serialization;
using System.Threading.RateLimiting;

const string DefaultOrigins = "http://localhost:3000,http://localhost:5173,http://localhost:5174";

var builder = WebApplication.CreateBuilder(args);
var configuration = builder.Configuration;
var services = builder.Services;

services.AddSingleton(configuration.GetSection("MongoDb").Get<MongoDbSettings>() ?? new MongoDbSettings());
services.AddSingleton<MongoContext>();
services.AddScoped<DatabaseSeeder>();

services.AddScoped<ProductService>();
services.AddScoped<CategoryService>();
services.AddScoped<MaterialService>();
services.AddScoped<OrderService>();
services.AddScoped<MessageService>();
services.AddScoped<SettingsService>();
services.AddScoped<ImageService>();
services.AddScoped<UserService>();

var jwtSettings = configuration.GetSection("Jwt").Get<JwtSettings>() ?? new JwtSettings();
var isTemporaryJwtKey = string.IsNullOrWhiteSpace(jwtSettings.SecretKey);
if (isTemporaryJwtKey)
    jwtSettings.SecretKey = Convert.ToHexString(RandomNumberGenerator.GetBytes(32));

var tokenService = new JwtTokenService(jwtSettings);
services.AddSingleton(tokenService);
services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = tokenService.ValidationParameters;
        options.Events = new JwtBearerEvents { OnTokenValidated = RejectDisabledUserAsync };
    });
services.AddAuthorization();

services.AddRateLimiter(options =>
{
    options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
    options.AddPolicy(AuthController.LoginRateLimit, context => RateLimitPartition.GetFixedWindowLimiter(
        context.Connection.RemoteIpAddress?.ToString() ?? string.Empty,
        _ => new FixedWindowRateLimiterOptions { PermitLimit = 10, Window = TimeSpan.FromMinutes(1) }));
});

services.AddControllers(options => options.ModelMetadataDetailsProviders.Add(new UkrainianValidationMessages())).AddJsonOptions(options =>
{
    // Field names in validation errors are then the same as in the request.
    options.JsonSerializerOptions.DictionaryKeyPolicy = JsonNamingPolicy.CamelCase;
    options.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter(JsonNamingPolicy.CamelCase));
    options.JsonSerializerOptions.DefaultIgnoreCondition = JsonIgnoreCondition.WhenWritingNull;
});
services.AddProblemDetails();
services.AddExceptionHandler<ApiExceptionHandler>();
services.AddSignalR();

services.AddCors(options => options.AddDefaultPolicy(policy => policy
    .WithOrigins((configuration["ALLOWED_ORIGINS"] ?? DefaultOrigins).Split(','))
    .AllowAnyMethod()
    .AllowAnyHeader()
    .AllowCredentials()));

// Static files only: compressing API responses that hold personal data over HTTPS is open to BREACH.
services.AddResponseCompression(options =>
{
    options.EnableForHttps = true;
    options.MimeTypes = ["text/html", "text/css", "text/javascript", "image/svg+xml"];
});

services.AddSwaggerGen(options =>
{
    options.SwaggerDoc("v1", new OpenApiInfo { Title = "Monument API", Version = "v1" });
    options.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme { Type = SecuritySchemeType.Http, Scheme = "bearer" });
    options.AddSecurityRequirement(document => new OpenApiSecurityRequirement
    {
        [new OpenApiSecuritySchemeReference("Bearer", document)] = []
    });
});

var app = builder.Build();

if (isTemporaryJwtKey)
    app.Logger.LogWarning("Jwt__SecretKey is not set: using a temporary key, logins will not survive a restart");

app.UseSecurityHeaders();
app.UseExceptionHandler();
app.UseResponseCompression();
app.UseStaticFiles(ResponseHeaders.StaticFiles);

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();
app.UseCors();
app.UseAuthentication();
app.UseAuthorization();
app.UseRateLimiter();

app.MapControllers();
app.MapHub<DataSyncHub>("/hubs/datasync");
app.MapGet("/health", () => new { status = "healthy" });

// The built UI is in wwwroot, and React handles its routes. Unknown API routes must not return HTML.
app.Map("/api/{**rest}", () => Results.NotFound());
app.MapFallbackToFile("index.html", ResponseHeaders.StaticFiles);

await SeedDatabaseAsync(app);
await app.RunAsync();

// A token stays valid until it expires, so disabling a user has to be checked on every request.
static async Task RejectDisabledUserAsync(TokenValidatedContext context)
{
    var users = context.HttpContext.RequestServices.GetRequiredService<UserService>();
    if (!await users.IsActiveAsync(context.Principal!.GetUserId()))
        context.Fail("The user is disabled or deleted");
}

static async Task SeedDatabaseAsync(WebApplication app)
{
    try
    {
        await using var scope = app.Services.CreateAsyncScope();
        await scope.ServiceProvider.GetRequiredService<DatabaseSeeder>().SeedAsync();
    }
    catch (Exception exception)
    {
        // The site can still serve pages and recover once the database is back.
        app.Logger.LogError(exception, "Database seeding failed");
    }
}
