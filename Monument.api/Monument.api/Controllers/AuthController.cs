using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Monument.Api.Contracts;
using Monument.Api.Models;
using Monument.Api.Services;
using System.Security.Claims;

namespace Monument.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class AuthController(UserService users) : ControllerBase
{
    public const string LoginRateLimit = "login";

    private Guid CurrentUserId => Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    [HttpPost("login")]
    [AllowAnonymous]
    [EnableRateLimiting(LoginRateLimit)]
    public async Task<ActionResult<LoginResponse>> Login(LoginRequest request) =>
        await users.LoginAsync(request) is { } response ? response : Unauthorized();

    [HttpGet("profile")]
    public async Task<ActionResult<UserProfile>> GetProfile() =>
        await users.GetProfileAsync(CurrentUserId) is { } profile ? profile : NotFound();

    [HttpPost("change-password")]
    public async Task<IActionResult> ChangePassword(ChangePasswordRequest request) =>
        await users.ChangePasswordAsync(CurrentUserId, request) ? NoContent() : NotFound();

    [HttpGet("users")]
    [Authorize(Roles = nameof(UserRole.Admin))]
    public Task<List<UserProfile>> GetUsers() => users.GetAllAsync();

    [HttpPost("users")]
    [Authorize(Roles = nameof(UserRole.Admin))]
    public Task<UserProfile> CreateUser(RegisterRequest request) => users.RegisterAsync(request);

    [HttpPatch("users/{id:guid}")]
    [Authorize(Roles = nameof(UserRole.Admin))]
    public async Task<ActionResult<UserProfile>> SetActive(Guid id, SetActiveRequest request) =>
        await users.SetActiveAsync(id, request.IsActive) is { } user ? user : NotFound();
}
