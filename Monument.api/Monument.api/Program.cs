using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.OpenApi;
using Monument.Api.Configuration;
using Monument.Api.Controllers;
using Monument.Api.Data;
using Monument.Api.Infrastructure;
using Monument.Api.Services;
using Monument.Api.Services.Accounts;
using Monument.Api.Services.Payments;
using System.Security.Cryptography;
using System.Text.Json;
using System.Text.Json.Serialization;

const string DefaultOrigins = "http://localhost:3000,http://localhost:5173,http://localhost:5174";

var builder = WebApplication.CreateBuilder(args);
var configuration = builder.Configuration;
var services = builder.Services;

services.AddOptions<MongoDbSettings>().BindConfiguration("MongoDb").ValidateDataAnnotations().ValidateOnStart();
services.AddOptions<RateLimitSettings>().BindConfiguration("RateLimits").ValidateDataAnnotations().ValidateOnStart();

services.AddSingleton<MongoContext>();
services.AddScoped<DatabaseMigrations>();
services.AddScoped<DatabaseSeeder>();
services.AddSingleton<DatabaseInitializer>();
services.AddHostedService(provider => provider.GetRequiredService<DatabaseInitializer>());
services.AddHostedService<ImageCleanup>();
services.AddHealthChecks().AddCheck<DatabaseHealthCheck>("database");

services.AddScoped<ProductService>();
services.AddScoped<CategoryService>();
services.AddScoped<MaterialService>();
services.AddScoped<OrderService>();
services.AddScoped<OrderMessageService>();
services.AddScoped<MessageService>();
services.AddScoped<SettingsService>();
services.AddScoped<ImageService>();
services.AddScoped<UserService>();
services.AddPayments(configuration);
services.AddAccounts(configuration);

var isTemporaryJwtKey = string.IsNullOrWhiteSpace(configuration["Jwt:SecretKey"]);
services.AddOptions<JwtSettings>()
    .BindConfiguration("Jwt")
    .PostConfigure(settings =>
    {
        if (isTemporaryJwtKey)
            settings.SecretKey = Convert.ToHexString(RandomNumberGenerator.GetBytes(32));
    })
    .ValidateDataAnnotations()
    .ValidateOnStart();

services.AddSingleton<JwtTokenService>();
services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme).AddJwtBearer().AddJwtBearer(AccountController.CustomerScheme);
services.AddOptions<JwtBearerOptions>(JwtBearerDefaults.AuthenticationScheme).Configure<JwtTokenService>((options, tokens) =>
{
    options.TokenValidationParameters = tokens.StaffValidation;
    options.Events = new JwtBearerEvents { OnMessageReceived = ReadHubToken, OnTokenValidated = RejectEndedSessionAsync };
});
services.AddOptions<JwtBearerOptions>(AccountController.CustomerScheme).Configure<JwtTokenService>((options, tokens) =>
{
    options.TokenValidationParameters = tokens.CustomerValidation;
    options.Events = new JwtBearerEvents { OnTokenValidated = RejectEndedCustomerSessionAsync };
});
services.AddAuthorization();

services.AddRateLimits();

services.AddControllers(options => options.ModelMetadataDetailsProviders.Add(new UkrainianValidationMessages())).AddJsonOptions(options =>
{
    // Field names in validation errors are then the same as in the request.
    options.JsonSerializerOptions.DictionaryKeyPolicy = JsonNamingPolicy.CamelCase;
    options.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter(JsonNamingPolicy.CamelCase, allowIntegerValues: false));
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
app.MapHub<DataSyncHub>(DataSyncHub.Path);

// The first is for the host, which restarts the app when it fails. A restart does not bring the database back.
app.MapGet("/health", () => new { status = "healthy" });
app.MapHealthChecks("/health/ready");

// The built UI is in wwwroot, and React handles its routes. Unknown API routes must not return HTML.
app.Map("/api/{**rest}", () => Results.NotFound());
app.MapFallbackToFile("index.html", ResponseHeaders.StaticFiles);

await app.RunAsync();

// Browsers cannot send headers with a WebSocket, so SignalR puts the token in the URL.
static Task ReadHubToken(MessageReceivedContext context)
{
    if (context.Request.Path.StartsWithSegments(DataSyncHub.Path))
        context.Token = context.Request.Query["access_token"];
    return Task.CompletedTask;
}

// A token stays valid until it expires, so a disabled user or a changed password has to be checked on every request.
static async Task RejectEndedCustomerSessionAsync(TokenValidatedContext context)
{
    var accounts = context.HttpContext.RequestServices.GetRequiredService<AccountService>();
    var customer = context.Principal!;
    if (!await accounts.IsSessionActiveAsync(customer.GetPhone(), customer.GetTokenVersion()))
        context.Fail("The customer signed out");
}

static async Task RejectEndedSessionAsync(TokenValidatedContext context)
{
    var users = context.HttpContext.RequestServices.GetRequiredService<UserService>();
    var user = context.Principal!;
    if (!await users.IsSessionActiveAsync(user.GetUserId(), user.GetTokenVersion()))
        context.Fail("The user is disabled or the password was changed");
}
