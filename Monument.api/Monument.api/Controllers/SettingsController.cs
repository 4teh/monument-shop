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
    public Task<SiteSettings> Get() => settings.GetAsync();

    [HttpPatch("contact")]
    public Task<SiteSettings> UpdateContact(ContactInfoRequest request) => settings.UpdateContactAsync(request);

    [HttpPatch("about")]
    public Task<SiteSettings> UpdateAbout(AboutInfoRequest request) => settings.UpdateAboutAsync(request);

    [HttpPatch("delivery")]
    public Task<SiteSettings> UpdateDelivery(DeliveryInfoRequest request) => settings.UpdateDeliveryAsync(request);
}
