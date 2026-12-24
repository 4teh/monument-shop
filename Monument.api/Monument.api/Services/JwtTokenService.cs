using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.JsonWebTokens;
using Microsoft.IdentityModel.Tokens;
using Monument.Api.Configuration;
using Monument.Api.Infrastructure;
using Monument.Api.Models;
using System.Security.Claims;
using System.Text;

namespace Monument.Api.Services;

public class JwtTokenService(IOptions<JwtSettings> options)
{
    // Shorter would mean a new message almost every visit: customers come once in a few days.
    private static readonly TimeSpan CustomerSession = TimeSpan.FromDays(7);

    private readonly JwtSettings _settings = options.Value;
    private readonly SymmetricSecurityKey _key = new(Encoding.UTF8.GetBytes(options.Value.SecretKey));

    // The audience keeps the two kinds of tokens apart: a customer never becomes staff.
    private string CustomerAudience => $"{_settings.Audience}.Customer";

    public TokenValidationParameters StaffValidation => ValidationFor(_settings.Audience);
    public TokenValidationParameters CustomerValidation => ValidationFor(CustomerAudience);

    public string GenerateToken(User user) => CreateToken(_settings.Audience, TimeSpan.FromMinutes(_settings.ExpirationMinutes),
        new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
        new Claim(ClaimTypes.Name, user.Username),
        new Claim(ClaimTypes.Role, user.Role.ToString()),
        new Claim(ClaimsPrincipalExtensions.TokenVersionClaim, user.TokenVersion.ToString()));

    public string GenerateCustomerToken(CustomerAccount account) => CreateToken(CustomerAudience, CustomerSession,
        new Claim(ClaimTypes.MobilePhone, account.Phone),
        new Claim(ClaimsPrincipalExtensions.TokenVersionClaim, account.TokenVersion.ToString()));

    private TokenValidationParameters ValidationFor(string audience) => new()
    {
        IssuerSigningKey = _key,
        ValidIssuer = _settings.Issuer,
        ValidAudience = audience,
        ClockSkew = TimeSpan.Zero
    };

    private string CreateToken(string audience, TimeSpan lifetime, params Claim[] claims) =>
        new JsonWebTokenHandler().CreateToken(new SecurityTokenDescriptor
        {
            Subject = new ClaimsIdentity(claims),
            Issuer = _settings.Issuer,
            Audience = audience,
            Expires = DateTime.UtcNow + lifetime,
            SigningCredentials = new SigningCredentials(_key, SecurityAlgorithms.HmacSha256)
        });
}
