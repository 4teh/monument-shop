using System.ComponentModel.DataAnnotations;

namespace Monument.Api.Configuration;

/// <summary>Requests per minute from one address.</summary>
public class RateLimitSettings
{
    [Range(1, int.MaxValue)]
    public int Passwords { get; set; } = 10;

    [Range(1, int.MaxValue)]
    public int PublicForms { get; set; } = 20;
}
