using System.ComponentModel.DataAnnotations;

namespace Monument.Api.Configuration;

public class JwtSettings
{
    [Required, MinLength(32, ErrorMessage = "Jwt:SecretKey must have at least 32 characters")]
    public string SecretKey { get; set; } = string.Empty;

    [Required]
    public string Issuer { get; set; } = "MonumentApi";

    [Required]
    public string Audience { get; set; } = "MonumentClient";

    [Range(1, 60 * 24 * 7)]
    public int ExpirationMinutes { get; set; } = 1440;
}
