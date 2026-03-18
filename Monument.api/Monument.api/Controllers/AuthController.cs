using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MongoDB.Driver;
using Monument.api.Models;
using Monument.api.Services;

namespace Monument.api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly MongoDbService _mongoDb;
        private readonly JwtTokenService _jwtService;
        private readonly ILogger<AuthController> _logger;

        public AuthController(
            MongoDbService mongoDb,
            JwtTokenService jwtService,
            ILogger<AuthController> logger)
        {
            _mongoDb = mongoDb;
            _jwtService = jwtService;
            _logger = logger;
        }

        [HttpPost("login")]
        public async Task<ActionResult<LoginResponse>> Login([FromBody] LoginRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.Username) || string.IsNullOrWhiteSpace(request.Password))
            {
                return BadRequest(new { message = "Username and password are required" });
            }

            var user = await _mongoDb.Users
                .Find(u => u.Username.ToLower() == request.Username.ToLower())
                .FirstOrDefaultAsync();

            if (user == null || !user.IsActive)
            {
                _logger.LogWarning("Failed login attempt for username: {Username}", request.Username);
                return Unauthorized(new { message = "Invalid credentials" });
            }

            // Перевірка пароля
            if (!BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash))
            {
                _logger.LogWarning("Failed login attempt (wrong password) for username: {Username}", request.Username);
                return Unauthorized(new { message = "Invalid credentials" });
            }

            // Оновлюємо час останнього входу
            var update = Builders<User>.Update.Set(u => u.LastLogin, DateTime.UtcNow);
            await _mongoDb.Users.UpdateOneAsync(u => u.Id == user.Id, update);

            // Генеруємо токен
            var token = _jwtService.GenerateToken(user);

            _logger.LogInformation("User {Username} logged in successfully", user.Username);

            return Ok(new LoginResponse
            {
                Token = token,
                Username = user.Username,
                Role = user.Role.ToString().ToLower()
            });
        }

        [Authorize(Roles = "Admin")]
        [HttpPost("register")]
        public async Task<ActionResult<User>> Register([FromBody] RegisterRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.Username) || string.IsNullOrWhiteSpace(request.Password))
            {
                return BadRequest(new { message = "Username and password are required" });
            }

            if (request.Password.Length < 6)
            {
                return BadRequest(new { message = "Password must be at least 6 characters" });
            }

            // Перевірка чи користувач вже існує
            var existingUser = await _mongoDb.Users
                .Find(u => u.Username.ToLower() == request.Username.ToLower())
                .FirstOrDefaultAsync();

            if (existingUser != null)
            {
                return BadRequest(new { message = "Username already exists" });
            }

            // Створення нового користувача
            var user = new User
            {
                Username = request.Username,
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.Password),
                Role = request.Role ?? UserRole.Manager,
                IsActive = true
            };

            await _mongoDb.Users.InsertOneAsync(user);

            _logger.LogInformation("New user registered: {Username} with role {Role}", user.Username, user.Role);

            // Не повертаємо хеш пароля
            user.PasswordHash = string.Empty;
            return CreatedAtAction(nameof(GetProfile), new { id = user.Id }, user);
        }

        [Authorize]
        [HttpGet("profile")]
        public async Task<ActionResult<UserProfile>> GetProfile()
        {
            var userId = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;

            if (string.IsNullOrEmpty(userId) || !Guid.TryParse(userId, out var userGuid))
            {
                return Unauthorized();
            }

            var user = await _mongoDb.Users
                .Find(u => u.Id == userGuid)
                .FirstOrDefaultAsync();

            if (user == null || !user.IsActive)
            {
                return NotFound();
            }

            return Ok(new UserProfile
            {
                Id = user.Id.ToString(),
                Username = user.Username,
                Role = user.Role.ToString().ToLower(),
                CreatedAt = user.CreatedAt,
                LastLogin = user.LastLogin
            });
        }

        [Authorize]
        [HttpPost("change-password")]
        public async Task<ActionResult> ChangePassword([FromBody] ChangePasswordRequest request)
        {
            var userId = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;

            if (string.IsNullOrEmpty(userId) || !Guid.TryParse(userId, out var userGuid))
            {
                return Unauthorized();
            }

            var user = await _mongoDb.Users
                .Find(u => u.Id == userGuid)
                .FirstOrDefaultAsync();

            if (user == null)
            {
                return NotFound();
            }

            // Перевірка старого пароля
            if (!BCrypt.Net.BCrypt.Verify(request.CurrentPassword, user.PasswordHash))
            {
                return BadRequest(new { message = "Current password is incorrect" });
            }

            if (request.NewPassword.Length < 6)
            {
                return BadRequest(new { message = "New password must be at least 6 characters" });
            }

            // Оновлення пароля
            var newHash = BCrypt.Net.BCrypt.HashPassword(request.NewPassword);
            var update = Builders<User>.Update.Set(u => u.PasswordHash, newHash);
            await _mongoDb.Users.UpdateOneAsync(u => u.Id == userGuid, update);

            _logger.LogInformation("User {Username} changed password", user.Username);

            return Ok(new { message = "Password changed successfully" });
        }

        [Authorize(Roles = "Admin")]
        [HttpGet("users")]
        public async Task<ActionResult<List<UserProfile>>> GetAllUsers()
        {
            var users = await _mongoDb.Users
                .Find(FilterDefinition<User>.Empty)
                .ToListAsync();

            var profiles = users.Select(u => new UserProfile
            {
                Id = u.Id.ToString(),
                Username = u.Username,
                Role = u.Role.ToString().ToLower(),
                CreatedAt = u.CreatedAt,
                LastLogin = u.LastLogin,
                IsActive = u.IsActive
            }).ToList();

            return Ok(profiles);
        }

        [Authorize(Roles = "Admin")]
        [HttpPatch("users/{id}/toggle-active")]
        public async Task<ActionResult> ToggleUserActive(Guid id)
        {
            var user = await _mongoDb.Users
                .Find(u => u.Id == id)
                .FirstOrDefaultAsync();

            if (user == null)
            {
                return NotFound();
            }

            var update = Builders<User>.Update.Set(u => u.IsActive, !user.IsActive);
            await _mongoDb.Users.UpdateOneAsync(u => u.Id == id, update);

            _logger.LogInformation("User {Username} active status toggled to {IsActive}", user.Username, !user.IsActive);

            return Ok(new { isActive = !user.IsActive });
        }
    }

    // DTOs
    public class LoginRequest
    {
        public string Username { get; set; } = string.Empty;
        public string Password { get; set; } = string.Empty;
    }

    public class LoginResponse
    {
        public string Token { get; set; } = string.Empty;
        public string Username { get; set; } = string.Empty;
        public string Role { get; set; } = string.Empty;
    }

    public class RegisterRequest
    {
        public string Username { get; set; } = string.Empty;
        public string Password { get; set; } = string.Empty;
        public UserRole? Role { get; set; }
    }

    public class ChangePasswordRequest
    {
        public string CurrentPassword { get; set; } = string.Empty;
        public string NewPassword { get; set; } = string.Empty;
    }

    public class UserProfile
    {
        public string Id { get; set; } = string.Empty;
        public string Username { get; set; } = string.Empty;
        public string Role { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
        public DateTime? LastLogin { get; set; }
        public bool IsActive { get; set; } = true;
    }

}
