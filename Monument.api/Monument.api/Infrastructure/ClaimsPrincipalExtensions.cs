using System.Security.Claims;

namespace Monument.Api.Infrastructure;

public static class ClaimsPrincipalExtensions
{
    public const string TokenVersionClaim = "ver";

    public static Guid GetUserId(this ClaimsPrincipal user) => Guid.Parse(user.FindFirstValue(ClaimTypes.NameIdentifier)!);

    /// <summary>The phone of a customer, as <see cref="Models.PhoneNumber.Normalize"/> writes it.</summary>
    public static string GetPhone(this ClaimsPrincipal user) => user.FindFirstValue(ClaimTypes.MobilePhone)!;

    public static int? GetTokenVersion(this ClaimsPrincipal user) =>
        int.TryParse(user.FindFirstValue(TokenVersionClaim), out var version) ? version : null;
}
