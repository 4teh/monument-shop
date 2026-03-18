namespace Monument.api.Configuration;

public class JwtSettings
{
    public string SecretKey { get; set; } = string.Empty;
    public string Issuer { get; set; } = "MonumentAPI";
    public string Audience { get; set; } = "MonumentClient";
    public int ExpirationMinutes { get; set; } = 1440; // 24 години
}
