using Microsoft.Extensions.Options;
using Monument.Api.Configuration;
using System.Threading.RateLimiting;

namespace Monument.Api.Infrastructure;

public static class RateLimits
{
    /// <summary>Guessing of passwords and codes.</summary>
    public const string Passwords = "passwords";

    /// <summary>Spam in forms that are open to everyone.</summary>
    public const string PublicForms = "public-forms";

    public static IServiceCollection AddRateLimits(this IServiceCollection services) => services.AddRateLimiter(options =>
    {
        options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
        options.AddPolicy(Passwords, context => PerAddress(context, settings => settings.Passwords));
        options.AddPolicy(PublicForms, context => PerAddress(context, settings => settings.PublicForms));
    });

    private static RateLimitPartition<string> PerAddress(HttpContext context, Func<RateLimitSettings, int> getLimit)
    {
        var settings = context.RequestServices.GetRequiredService<IOptions<RateLimitSettings>>().Value;
        return RateLimitPartition.GetFixedWindowLimiter(
            context.Connection.RemoteIpAddress?.ToString() ?? string.Empty,
            _ => new FixedWindowRateLimiterOptions { PermitLimit = getLimit(settings), Window = TimeSpan.FromMinutes(1) });
    }
}
