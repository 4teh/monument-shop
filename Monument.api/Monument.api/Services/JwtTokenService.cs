using Microsoft.IdentityModel.JsonWebTokens;
using Microsoft.IdentityModel.Tokens;
using Monument.Api.Configuration;
using Monument.Api.Models;
using System.Security.Claims;
using System.Text;

namespace Monument.Api.Services;

public class JwtTokenService(JwtSettings settings)
{
    private readonly SymmetricSecurityKey _key = new(Encoding.UTF8.GetBytes(settings.SecretKey));

    public TokenValidationParameters ValidationParameters => new()
    {
        IssuerSigningKey = _key,
        ValidIssuer = settings.Issuer,
        ValidAudience = settings.Audience,
        ClockSkew = TimeSpan.Zero
    };

    public string GenerateToken(User user) => new JsonWebTokenHandler().CreateToken(new SecurityTokenDescriptor
    {
        Subject = new ClaimsIdentity(
        [
            new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
            new Claim(ClaimTypes.Name, user.Username),
            new Claim(ClaimTypes.Role, user.Role.ToString())
        ]),
        Issuer = settings.Issuer,
        Audience = settings.Audience,
        Expires = DateTime.UtcNow.AddMinutes(settings.ExpirationMinutes),
        SigningCredentials = new SigningCredentials(_key, SecurityAlgorithms.HmacSha256)
    });
}
