using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using Monument.api.Configuration;
using Monument.api.Hubs;
using Monument.api.Middleware;
using Monument.api.Services;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using System.Text.Json.Serialization;

var builder = WebApplication.CreateBuilder(args);
var allowedOrigins = Environment.GetEnvironmentVariable("ALLOWED_ORIGINS") ?? "http://localhost:3000,http://localhost:5173,http://localhost:5174";

// Налаштування MongoDB
var mongoDbSettings = new MongoDbSettings();
builder.Configuration.GetSection("MongoDb").Bind(mongoDbSettings);
builder.Services.AddSingleton(mongoDbSettings);
builder.Services.AddSingleton<MongoDbService>();
builder.Services.AddScoped<DatabaseSeeder>();

// Налаштування JWT
var jwtSettings = new JwtSettings();
builder.Configuration.GetSection("Jwt").Bind(jwtSettings);

// Ключ підпису не зберігається в репозиторії. Без Jwt__SecretKey генеруємо тимчасовий:
// API працює, але після перезапуску всім доведеться увійти знову.
var isTemporaryJwtKey = string.IsNullOrWhiteSpace(jwtSettings.SecretKey);
if (isTemporaryJwtKey)
    jwtSettings.SecretKey = Convert.ToHexString(RandomNumberGenerator.GetBytes(32));
builder.Services.AddSingleton(jwtSettings);
builder.Services.AddSingleton<JwtTokenService>();

// Додавання автентифікації
builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuerSigningKey = true,
        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSettings.SecretKey)),
        ValidateIssuer = true,
        ValidIssuer = jwtSettings.Issuer,
        ValidateAudience = true,
        ValidAudience = jwtSettings.Audience,
        ValidateLifetime = true,
        ClockSkew = TimeSpan.Zero
    };

    // Підтримка JWT для SignalR
    options.Events = new JwtBearerEvents
    {
        OnMessageReceived = context =>
        {
            var accessToken = context.Request.Query["access_token"];
            var path = context.HttpContext.Request.Path;

            if (!string.IsNullOrEmpty(accessToken) && path.StartsWithSegments("/hubs"))
            {
                context.Token = accessToken;
            }

            return Task.CompletedTask;
        }
    };
});

builder.Services.AddScoped<ImageStorageService>();

builder.Services.AddAuthorization();

// Додавання контролерів з налаштуваннями JSON
builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        // CamelCase для відповідності фронтенду
        options.JsonSerializerOptions.PropertyNamingPolicy = JsonNamingPolicy.CamelCase;
        options.JsonSerializerOptions.WriteIndented = true;

        // Конвертер для enum в snake_case (pending, in_progress тощо)
        options.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter(JsonNamingPolicy.CamelCase));

        // Ігнорування null значень
        options.JsonSerializerOptions.DefaultIgnoreCondition = JsonIgnoreCondition.WhenWritingNull;
    });

// Налаштування CORS для React
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowReactApp", policy =>
    {
        policy.WithOrigins(allowedOrigins.Split(','))
            .AllowAnyMethod() 
            .AllowAnyHeader()
            .AllowCredentials(); // Для SignalR
    });
});

// Додавання SignalR
builder.Services.AddSignalR()
    .AddJsonProtocol(options =>
    {
        options.PayloadSerializerOptions.PropertyNamingPolicy = JsonNamingPolicy.CamelCase;
        options.PayloadSerializerOptions.Converters.Add(new JsonStringEnumConverter(JsonNamingPolicy.CamelCase));
    });

// Swagger для документації API
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new()
    {
        Title = "Monument API",
        Version = "v1",
        Description = "API для управління каталогом пам'ятників"
    });
});

// Стискаємо лише статику сайту: у відповідях API є персональні дані
builder.Services.AddResponseCompression(options =>
{
    options.EnableForHttps = true;
    options.MimeTypes = ["text/html", "text/css", "text/javascript", "image/svg+xml"];
});

var app = builder.Build();

if (isTemporaryJwtKey)
    app.Logger.LogWarning("Jwt__SecretKey is not set: using a temporary key, logins will not survive a restart");

app.UseResponseCompression();
app.UseStaticFiles();

// Глобальна обробка помилок
app.UseErrorHandling();

// Логування запитів
app.UseRequestLogging();

// Налаштування HTTP pipeline
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI(c =>
    {
        c.SwaggerEndpoint("/swagger/v1/swagger.json", "Monument API v1");
        c.RoutePrefix = string.Empty; // Swagger на головній сторінці
    });
}

app.UseHttpsRedirection();

app.UseCors("AllowReactApp");

app.UseAuthentication();
app.UseAuthorization();

// Маршрутизація контролерів (усі з префіксом /api/)
app.MapControllers();

// Маршрут SignalR Hub
app.MapHub<DataSyncHub>("/hubs/datasync");

// Зібраний сайт лежить у wwwroot (див. Dockerfile у корені): його маршрути обробляє React
app.Map("/api/{**rest}", () => Results.NotFound()); // невідомий API не має віддавати HTML
app.MapFallbackToFile("index.html");

// Простий health check
app.MapGet("/health", () => Results.Ok(new { status = "healthy", timestamp = DateTime.UtcNow }));

// Seed початкових даних (працює і в Production)
try
{
    using var scope = app.Services.CreateScope();
    var seeder = scope.ServiceProvider.GetRequiredService<DatabaseSeeder>();

    Console.WriteLine("🚀 Starting Database Seeder...");
    await seeder.SeedAsync();           // ← твій метод
    Console.WriteLine("✅ Database seeding completed successfully!");
}
catch (Exception ex)
{
    Console.WriteLine($"❌ Database seeding failed: {ex.Message}");
    // Важливо: не кидаємо exception, щоб app продовжив працювати
}

app.Run();
