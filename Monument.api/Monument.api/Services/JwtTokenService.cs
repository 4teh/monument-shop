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
    private readonly JwtSettings _settings = options.Value;
    private readonly SymmetricSecurityKey _key = new(Encoding.UTF8.GetBytes(options.Value.SecretKey));

    public TokenValidationParameters ValidationParameters => new()
    {
        IssuerSigningKey = _key,
        ValidIssuer = _settings.Issuer,
        ValidAudience = _settings.Audience,
        ClockSkew = TimeSpan.Zero
    };

    public string GenerateToken(User user) => new JsonWebTokenHandler().CreateToken(new SecurityTokenDescriptor
    {
        Subject = new ClaimsIdentity(
        [
            new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
            new Claim(ClaimTypes.Name, user.Username),
            new Claim(ClaimTypes.Role, user.Role.ToString()),
            new Claim(ClaimsPrincipalExtensions.TokenVersionClaim, user.TokenVersion.ToString())
        ]),
        Issuer = _settings.Issuer,
        Audience = _settings.Audience,
        Expires = DateTime.UtcNow.AddMinutes(_settings.ExpirationMinutes),
        SigningCredentials = new SigningCredentials(_key, SecurityAlgorithms.HmacSha256)
    });
}
