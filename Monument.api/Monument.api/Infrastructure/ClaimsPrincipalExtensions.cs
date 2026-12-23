using System.Security.Claims;

namespace Monument.Api.Infrastructure;

public static class ClaimsPrincipalExtensions
{
    public const string TokenVersionClaim = "ver";

    public static Guid GetUserId(this ClaimsPrincipal user) => Guid.Parse(user.FindFirstValue(ClaimTypes.NameIdentifier)!);

    public static int? GetTokenVersion(this ClaimsPrincipal user) =>
        int.TryParse(user.FindFirstValue(TokenVersionClaim), out var version) ? version : null;
}
