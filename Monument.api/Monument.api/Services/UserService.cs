using MongoDB.Driver;
using Monument.Api.Contracts;
using Monument.Api.Data;
using Monument.Api.Infrastructure;
using Monument.Api.Models;

namespace Monument.Api.Services;

public class UserService(MongoContext db, JwtTokenService tokens, ILogger<UserService> logger)
{
    private static readonly UpdateDefinitionBuilder<User> Update = Builders<User>.Update;

    /// <returns>Null when the credentials are wrong or the user is disabled.</returns>
    public async Task<LoginResponse?> LoginAsync(LoginRequest request)
    {
        var user = await db.Users
            .Find(u => u.Username == request.Username, new FindOptions { Collation = MongoContext.CaseInsensitive })
            .FirstOrDefaultAsync();

        if (user is not { IsActive: true } || !BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash))
        {
            logger.LogWarning("Failed login attempt for {Username}", request.Username);
            return null;
        }

        await db.Users.UpdateOneAsync(u => u.Id == user.Id, Update.Set(u => u.LastLogin, DateTime.UtcNow));
        return new LoginResponse(tokens.GenerateToken(user), user.Username, user.Role);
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

        return UserProfile.From(user);
    }

    public async Task<List<UserProfile>> GetAllAsync()
    {
        var users = await db.Users.Find(FilterDefinition<User>.Empty).ToListAsync();
        return users.ConvertAll(UserProfile.From);
    }

    public Task<bool> IsActiveAsync(Guid id) => db.Users.Find(u => u.Id == id && u.IsActive).AnyAsync();

    public async Task<UserProfile?> GetProfileAsync(Guid id)
    {
        var user = await db.Users.Find(u => u.Id == id).FirstOrDefaultAsync();
        return user == null ? null : UserProfile.From(user);
    }

    public async Task<bool> ChangePasswordAsync(Guid id, ChangePasswordRequest request)
    {
        var user = await db.Users.Find(u => u.Id == id).FirstOrDefaultAsync();
        if (user == null)
            return false;
        if (!BCrypt.Net.BCrypt.Verify(request.CurrentPassword, user.PasswordHash))
            throw new BusinessRuleException("Поточний пароль невірний");

        var hash = BCrypt.Net.BCrypt.HashPassword(request.NewPassword);
        await db.Users.UpdateOneAsync(u => u.Id == id, Update.Set(u => u.PasswordHash, hash));
        return true;
    }

    public async Task<UserProfile?> SetActiveAsync(Guid id, bool isActive)
    {
        var user = await db.Users.FindOneAndUpdateAsync<User>(
            u => u.Id == id,
            Update.Set(u => u.IsActive, isActive),
            new() { ReturnDocument = ReturnDocument.After });

        return user == null ? null : UserProfile.From(user);
    }
}
