using MongoDB.Driver;
using Monument.Api.Contracts;
using Monument.Api.Data;
using Monument.Api.Infrastructure;
using Monument.Api.Models;

namespace Monument.Api.Services;

public class UserService(MongoContext db, JwtTokenService tokens, ILogger<UserService> logger)
{
    private static readonly UpdateDefinitionBuilder<User> Update = Builders<User>.Update;

    // Checked when there is no such user, so that the response time does not tell which names exist.
    private static readonly string AbsentUserHash = BCrypt.Net.BCrypt.HashPassword(Guid.NewGuid().ToString());

    /// <returns>Null when the credentials are wrong or the user is disabled.</returns>
    public async Task<LoginResponse?> LoginAsync(LoginRequest request)
    {
        var user = await db.Users
            .Find(u => u.Username == request.Username, new FindOptions { Collation = MongoContext.CaseInsensitive })
            .FirstOrDefaultAsync();

        var isPasswordCorrect = BCrypt.Net.BCrypt.Verify(request.Password, user?.PasswordHash ?? AbsentUserHash);
        if (user is not { IsActive: true } || !isPasswordCorrect)
        {
            logger.LogWarning("Failed login attempt for {Username}", request.Username);
            return null;
        }

        await db.Users.UpdateOneAsync(u => u.Id == user.Id, Update.Set(u => u.LastLogin, DateTime.UtcNow));
        return ToLoginResponse(user);
    }

    public async Task<UserProfile> RegisterAsync(RegisterRequest request)
    {
        var user = new User
        {
            Username = request.Username.Trim(),
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.Password),
            Role = request.Role
        };

        try
        {
            await db.Users.InsertOneAsync(user);
        }
        catch (MongoWriteException ex) when (ex.WriteError.Category == ServerErrorCategory.DuplicateKey)
        {
            throw new BusinessRuleException("Користувач із таким іменем уже існує");
        }

        logger.LogInformation("User {Username} created with role {Role}", user.Username, user.Role);
        return UserProfile.From(user);
    }

    public async Task<List<UserProfile>> GetAllAsync(CancellationToken cancellationToken)
    {
        var users = await db.Users.Find(FilterDefinition<User>.Empty).SortBy(u => u.CreatedAt).ToListAsync(cancellationToken);
        return users.ConvertAll(UserProfile.From);
    }

    public async Task<bool> IsSessionActiveAsync(Guid id, int? tokenVersion)
    {
        var user = await db.Users.Find(u => u.Id == id).FirstOrDefaultAsync();
        return user is { IsActive: true } && user.TokenVersion == tokenVersion;
    }

    public async Task<UserProfile?> GetProfileAsync(Guid id, CancellationToken cancellationToken)
    {
        var user = await db.Users.Find(u => u.Id == id).FirstOrDefaultAsync(cancellationToken);
        return user == null ? null : UserProfile.From(user);
    }

    public async Task<LoginResponse?> ChangePasswordAsync(Guid id, ChangePasswordRequest request)
    {
        var user = await db.Users.Find(u => u.Id == id).FirstOrDefaultAsync();
        if (user == null)
            return null;
        if (!BCrypt.Net.BCrypt.Verify(request.CurrentPassword, user.PasswordHash))
            throw new BusinessRuleException("Поточний пароль невірний");

        var hash = BCrypt.Net.BCrypt.HashPassword(request.NewPassword);
        var updated = await db.Users.FindOneAndUpdateAsync<User>(
            u => u.Id == id,
            Update.Set(u => u.PasswordHash, hash).Inc(u => u.TokenVersion, 1),
            new() { ReturnDocument = ReturnDocument.After });

        return updated == null ? null : ToLoginResponse(updated);
    }

    public async Task<UserProfile?> SetActiveAsync(Guid currentUserId, Guid id, bool isActive)
    {
        // Otherwise the last administrator could lock everyone out.
        if (id == currentUserId && !isActive)
            throw new BusinessRuleException("Не можна вимкнути власний обліковий запис");

        var user = await db.Users.FindOneAndUpdateAsync<User>(
            u => u.Id == id,
            Update.Set(u => u.IsActive, isActive).Inc(u => u.TokenVersion, 1),
            new() { ReturnDocument = ReturnDocument.After });

        if (user == null)
            return null;

        logger.LogInformation("User {Username} is now {State}", user.Username, isActive ? "active" : "disabled");
        return UserProfile.From(user);
    }

    private LoginResponse ToLoginResponse(User user) => new(tokens.GenerateToken(user), user.Username, user.Role);
}
