using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Monument.Api.Contracts;
using Monument.Api.Infrastructure;
using Monument.Api.Models;
using Monument.Api.Services;

namespace Monument.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class AuthController(UserService users) : ControllerBase
{
    [HttpPost("login")]
    [AllowAnonymous]
    [EnableRateLimiting(RateLimits.Passwords)]
    public async Task<ActionResult<LoginResponse>> Login(LoginRequest request) =>
        await users.LoginAsync(request) is { } response ? response : Unauthorized();

    [HttpGet("profile")]
    public async Task<ActionResult<UserProfile>> GetProfile(CancellationToken cancellationToken) =>
        await users.GetProfileAsync(User.GetUserId(), cancellationToken) is { } profile ? profile : NotFound();

    /// <summary>Ends all other sessions of the user. The current one continues with the returned token.</summary>
    [HttpPost("change-password")]
    [EnableRateLimiting(RateLimits.Passwords)]
    public async Task<ActionResult<LoginResponse>> ChangePassword(ChangePasswordRequest request) =>
        await users.ChangePasswordAsync(User.GetUserId(), request) is { } response ? response : NotFound();

    [HttpGet("users")]
    [Authorize(Roles = nameof(UserRole.Admin))]
    public Task<List<UserProfile>> GetUsers(CancellationToken cancellationToken) => users.GetAllAsync(cancellationToken);

    [HttpPost("users")]
    [Authorize(Roles = nameof(UserRole.Admin))]
    public Task<UserProfile> CreateUser(RegisterRequest request) => users.RegisterAsync(request);

    [HttpPatch("users/{id:guid}")]
    [Authorize(Roles = nameof(UserRole.Admin))]
    public async Task<ActionResult<UserProfile>> SetActive(Guid id, SetActiveRequest request) =>
        await users.SetActiveAsync(User.GetUserId(), id, request.IsActive!.Value) is { } user ? user : NotFound();
}
