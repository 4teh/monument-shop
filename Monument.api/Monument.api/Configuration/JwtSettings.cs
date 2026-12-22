namespace Monument.Api.Configuration;

public class JwtSettings
{
    public string SecretKey { get; set; } = string.Empty;
    public string Issuer { get; set; } = "MonumentApi";
    public string Audience { get; set; } = "MonumentClient";
    public int ExpirationMinutes { get; set; } = 1440;
}
