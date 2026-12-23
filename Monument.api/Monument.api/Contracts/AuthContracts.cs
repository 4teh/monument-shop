using Monument.Api.Models;
using System.ComponentModel.DataAnnotations;
using System.Text;

namespace Monument.Api.Contracts;

/// <summary>BCrypt ignores everything after 72 bytes, and a Cyrillic letter takes two.</summary>
[AttributeUsage(AttributeTargets.Property | AttributeTargets.Parameter)]
public class PasswordAttribute : ValidationAttribute
{
    private const int MinLength = 6;
    private const int MaxBytes = 72;

    protected override ValidationResult? IsValid(object? value, ValidationContext validationContext) => value switch
    {
        string { Length: < MinLength } => new ValidationResult($"Щонайменше {MinLength} символів"),
        string password when Encoding.UTF8.GetByteCount(password) > MaxBytes =>
            new ValidationResult($"Пароль задовгий: до {MaxBytes} латинських або {MaxBytes / 2} українських літер"),
        _ => ValidationResult.Success
    };
}

public record LoginRequest([Required] string Username, [Required] string Password);

public record LoginResponse(string Token, string Username, UserRole Role);

public record RegisterRequest(
    [Required, StringLength(50)] string Username,
    [Required, Password] string Password,
    UserRole Role = UserRole.Manager);

public record ChangePasswordRequest(
    [Required] string CurrentPassword,
    [Required, Password] string NewPassword);

public record UserProfile(Guid Id, string Username, UserRole Role, DateTime CreatedAt, DateTime? LastLogin, bool IsActive)
{
    public static UserProfile From(User user) =>
        new(user.Id, user.Username, user.Role, user.CreatedAt, user.LastLogin, user.IsActive);
}

public record SetActiveRequest([Required] bool? IsActive);
