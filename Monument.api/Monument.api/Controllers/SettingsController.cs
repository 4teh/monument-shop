using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Monument.Api.Contracts;
using Monument.Api.Models;
using Monument.Api.Services;

namespace Monument.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = nameof(UserRole.Admin))]
public class SettingsController(SettingsService settings) : ControllerBase
{
    [HttpGet]
    [AllowAnonymous]
    public Task<SettingsResponse> Get(CancellationToken cancellationToken) => settings.GetAsync(cancellationToken);

    [HttpPatch("contact")]
    public Task<SettingsResponse> UpdateContact(ContactInfoRequest request) => settings.UpdateContactAsync(request);

    [HttpPatch("about")]
    public Task<SettingsResponse> UpdateAbout(AboutInfoRequest request) => settings.UpdateAboutAsync(request);

    [HttpPatch("delivery")]
    public Task<SettingsResponse> UpdateDelivery(DeliveryInfoRequest request) => settings.UpdateDeliveryAsync(request);

    [HttpPatch("order-guide")]
    public Task<SettingsResponse> UpdateOrderGuide(OrderGuideRequest request) => settings.UpdateOrderGuideAsync(request);
}
