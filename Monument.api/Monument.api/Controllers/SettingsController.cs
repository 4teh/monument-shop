using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.SignalR;
using MongoDB.Driver;
using Monument.api.Hubs;
using Monument.api.Models;
using Monument.api.Services;

namespace Monument.api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class SettingsController : ControllerBase
    {
        private readonly MongoDbService _mongoDb;
        private readonly IHubContext<DataSyncHub> _hubContext;

        public SettingsController(MongoDbService mongoDb, IHubContext<DataSyncHub> hubContext)
        {
            _mongoDb = mongoDb;
            _hubContext = hubContext;
        }

        [HttpGet]
        public async Task<ActionResult<SiteSettings>> Get()
        {
            var settings = await _mongoDb.SiteSettings
                .Find(Builders<SiteSettings>.Filter.Empty)
                .FirstOrDefaultAsync();

            if (settings == null)
            {
                // Створюємо налаштування за замовчуванням
                settings = new SiteSettings
                {
                    Phone = "",
                    Email = "",
                    Address = "",
                    WorkingHoursWeekdays = "9:00 - 18:00",
                    WorkingHoursWeekend = "10:00 - 16:00",
                    AboutHistory = "",
                    DeliveryNote = ""
                };
                await _mongoDb.SiteSettings.InsertOneAsync(settings);
            }

            return Ok(settings);
        }

        [Authorize(Roles = "Admin")]
        [HttpPut]
        public async Task<ActionResult<SiteSettings>> Update([FromBody] SiteSettings settings)
        {
            var existingSettings = await _mongoDb.SiteSettings
                .Find(Builders<SiteSettings>.Filter.Empty)
                .FirstOrDefaultAsync();

            if (existingSettings == null)
            {
                // Якщо налаштувань немає, створюємо нові
                if (settings.Id == Guid.Empty)
                    settings.Id = Guid.NewGuid();

                await _mongoDb.SiteSettings.InsertOneAsync(settings);
            }
            else
            {
                // Оновлюємо існуючі
                settings.Id = existingSettings.Id;
                var filter = Builders<SiteSettings>.Filter.Eq(s => s.Id, existingSettings.Id);
                await _mongoDb.SiteSettings.ReplaceOneAsync(filter, settings);
            }

            // Сповіщення через SignalR
            await _hubContext.Clients.All.SendAsync("SettingsChanged");

            return Ok(settings);
        }

        [Authorize(Roles = "Admin")]
        [HttpPatch("contact")]
        public async Task<ActionResult<SiteSettings>> UpdateContact([FromBody] ContactInfoRequest request)
        {
            var settings = await _mongoDb.SiteSettings
                .Find(Builders<SiteSettings>.Filter.Empty)
                .FirstOrDefaultAsync();

            if (settings == null)
                return NotFound();

            var update = Builders<SiteSettings>.Update
                .Set(s => s.Phone, request.Phone)
                .Set(s => s.Email, request.Email)
                .Set(s => s.Address, request.Address)
                .Set(s => s.WorkingHoursWeekdays, request.WorkingHoursWeekdays)
                .Set(s => s.WorkingHoursWeekend, request.WorkingHoursWeekend);

            await _mongoDb.SiteSettings.UpdateOneAsync(s => s.Id == settings.Id, update);

            settings.Phone = request.Phone;
            settings.Email = request.Email;
            settings.Address = request.Address;
            settings.WorkingHoursWeekdays = request.WorkingHoursWeekdays;
            settings.WorkingHoursWeekend = request.WorkingHoursWeekend;

            // Сповіщення через SignalR
            await _hubContext.Clients.All.SendAsync("SettingsChanged");

            return Ok(settings);
        }

        [Authorize(Roles = "Admin")]
        [HttpPatch("about")]
        public async Task<ActionResult<SiteSettings>> UpdateAbout([FromBody] AboutInfoRequest request)
        {
            var settings = await _mongoDb.SiteSettings
                .Find(Builders<SiteSettings>.Filter.Empty)
                .FirstOrDefaultAsync();

            if (settings == null)
                return NotFound();

            var update = Builders<SiteSettings>.Update
                .Set(s => s.AboutHistory, request.AboutHistory)
                .Set(s => s.AboutValues, request.AboutValues)
                .Set(s => s.AboutStats, request.AboutStats);

            await _mongoDb.SiteSettings.UpdateOneAsync(s => s.Id == settings.Id, update);

            settings.AboutHistory = request.AboutHistory;
            settings.AboutValues = request.AboutValues;
            settings.AboutStats = request.AboutStats;

            // Сповіщення через SignalR
            await _hubContext.Clients.All.SendAsync("SettingsChanged");

            return Ok(settings);
        }

        [Authorize(Roles = "Admin")]
        [HttpPatch("delivery")]
        public async Task<ActionResult<SiteSettings>> UpdateDelivery([FromBody] DeliveryInfoRequest request)
        {
            var settings = await _mongoDb.SiteSettings
                .Find(Builders<SiteSettings>.Filter.Empty)
                .FirstOrDefaultAsync();

            if (settings == null)
                return NotFound();

            var update = Builders<SiteSettings>.Update
                .Set(s => s.DeliveryMethods, request.DeliveryMethods)
                .Set(s => s.DeliveryRates, request.DeliveryRates)
                .Set(s => s.DeliveryNote, request.DeliveryNote);

            await _mongoDb.SiteSettings.UpdateOneAsync(s => s.Id == settings.Id, update);

            settings.DeliveryMethods = request.DeliveryMethods;
            settings.DeliveryRates = request.DeliveryRates;
            settings.DeliveryNote = request.DeliveryNote;

            // Сповіщення через SignalR
            await _hubContext.Clients.All.SendAsync("SettingsChanged");

            return Ok(settings);
        }
    }

    public class ContactInfoRequest
    {
        public string Phone { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Address { get; set; } = string.Empty;
        public string WorkingHoursWeekdays { get; set; } = string.Empty;
        public string WorkingHoursWeekend { get; set; } = string.Empty;
    }

    public class AboutInfoRequest
    {
        public string AboutHistory { get; set; } = string.Empty;
        public List<AboutValue> AboutValues { get; set; } = new();
        public List<AboutStat> AboutStats { get; set; } = new();
    }

    public class DeliveryInfoRequest
    {
        public List<DeliveryMethod> DeliveryMethods { get; set; } = new();
        public List<DeliveryRate> DeliveryRates { get; set; } = new();
        public string DeliveryNote { get; set; } = string.Empty;
    }
}
