using Monument.Api.Models;
using System.ComponentModel.DataAnnotations;

namespace Monument.Api.Contracts;

public static class PasswordRules
{
    public const int MinLength = 6;

    // BCrypt ignores everything after 72 bytes.
    public const int MaxLength = 72;
}

public record LoginRequest([Required] string Username, [Required] string Password);

public record LoginResponse(string Token, string Username, UserRole Role);

public record RegisterRequest(
    [Required, StringLength(50)] string Username,
    [Required, StringLength(PasswordRules.MaxLength, MinimumLength = PasswordRules.MinLength)] string Password,
    UserRole Role = UserRole.Manager);

public record ChangePasswordRequest(
    [Required] string CurrentPassword,
    [Required, StringLength(PasswordRules.MaxLength, MinimumLength = PasswordRules.MinLength)] string NewPassword);

public record UserProfile(Guid Id, string Username, UserRole Role, DateTime CreatedAt, DateTime? LastLogin, bool IsActive)
{
    public static UserProfile From(User user) =>
        new(user.Id, user.Username, user.Role, user.CreatedAt, user.LastLogin, user.IsActive);
}

public record SetActiveRequest(bool IsActive);
