using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Monument.Api.Contracts;
using Monument.Api.Infrastructure;
using Monument.Api.Services;
using Monument.Api.Services.Accounts;

namespace Monument.Api.Controllers;

/// <summary>The account of a customer. Tokens of the staff do not work here, and tokens of customers work only here.</summary>
[ApiController]
[Route("api/[controller]")]
[Authorize(AuthenticationSchemes = CustomerScheme)]
public class AccountController(AccountService accounts, OrderMessageService orders) : ControllerBase
{
    public const string CustomerScheme = "Customer";

    [HttpPost("codes")]
    [AllowAnonymous]
    [EnableRateLimiting(RateLimits.Passwords)]
    public Task<PhoneCodeResponse> SendCode(PhoneCodeRequest request, CancellationToken cancellationToken) =>
        accounts.SendCodeAsync(request.Phone, cancellationToken);

    [HttpPost("login")]
    [AllowAnonymous]
    [EnableRateLimiting(RateLimits.Passwords)]
    public Task<CustomerLoginResponse> Login(CustomerLoginRequest request) => accounts.LoginAsync(request.Phone, request.Code);

    [HttpPost("logout")]
    public async Task<IActionResult> Logout()
    {
        await accounts.LogoutAsync(User.GetPhone());
        return NoContent();
    }

    [HttpGet("orders")]
    public Task<List<CustomerOrder>> GetOrders(CancellationToken cancellationToken) =>
        orders.GetOrdersAsync(User.GetPhone(), cancellationToken);

    [HttpGet("orders/unread")]
    public Task<UnreadReplies> GetUnread(CancellationToken cancellationToken) =>
        orders.CountUnreadRepliesAsync(User.GetPhone(), cancellationToken);

    [HttpPatch("orders/{id:guid}/messages/read")]
    public async Task<IActionResult> MarkRepliesAsRead(Guid id, MarkMessagesReadRequest request) =>
        await orders.MarkReplyAsReadAsync(id, User.GetPhone(), request.Count!.Value) ? NoContent() : NotFound();

    [HttpPost("orders/{id:guid}/files")]
    [EnableRateLimiting(RateLimits.PublicForms)]
    [RequestSizeLimit(OrderMessageService.MaxFilesPerMessage * ImageService.MaxFileSize)]
    public async Task<ActionResult<CustomerOrder>> AddFiles(Guid id, [FromForm] OrderFilesRequest request) =>
        await orders.AddFromCustomerAsync(id, User.GetPhone(), request.Text, request.Files.ToImageFiles()) is { } order ? order : NotFound();

    [HttpGet("orders/{id:guid}/files/{fileId:guid}")]
    public async Task<IActionResult> GetFile(Guid id, Guid fileId, CancellationToken cancellationToken) =>
        await orders.FindCustomerFileAsync(id, User.GetPhone(), fileId, cancellationToken) is { } file ? this.PrivateFile(file) : NotFound();

    [HttpPost("orders/{id:guid}/messages/{messageId:guid}/approval")]
    public async Task<ActionResult<CustomerOrder>> Approve(Guid id, Guid messageId) =>
        await orders.ApproveAsync(id, User.GetPhone(), messageId) is { } order ? order : NotFound();

    [HttpPost("orders/{id:guid}/messages")]
    [EnableRateLimiting(RateLimits.PublicForms)]
    public async Task<ActionResult<CustomerOrder>> AddMessage(Guid id, OrderMessageRequest request) =>
        await orders.AddFromCustomerAsync(id, User.GetPhone(), request.Text) is { } order ? order : NotFound();
}
