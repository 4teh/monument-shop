using Microsoft.AspNetCore.SignalR;
using MongoDB.Driver;
using Monument.Api.Contracts;
using Monument.Api.Data;
using Monument.Api.Infrastructure;
using Monument.Api.Models;

namespace Monument.Api.Services;

/// <summary>Site settings are a single document, created by the seeder or on the first update.</summary>
public class SettingsService(MongoContext db, IHubContext<DataSyncHub, IDataSyncClient> hub)
{
    private static readonly UpdateDefinitionBuilder<SiteSettings> Update = Builders<SiteSettings>.Update;

    public async Task<SiteSettings> GetAsync() =>
        await db.SiteSettings.Find(FilterDefinition<SiteSettings>.Empty).FirstOrDefaultAsync() ?? new SiteSettings();

    public Task<SiteSettings> UpdateContactAsync(ContactInfoRequest request) => UpdateAsync(Update
        .Set(s => s.Phone, request.Phone)
        .Set(s => s.Email, request.Email)
        .Set(s => s.Address, request.Address)
        .Set(s => s.WorkingHoursWeekdays, request.WorkingHoursWeekdays)
        .Set(s => s.WorkingHoursWeekend, request.WorkingHoursWeekend));

    public Task<SiteSettings> UpdateAboutAsync(AboutInfoRequest request) => UpdateAsync(Update
        .Set(s => s.AboutHistory, request.AboutHistory)
        .Set(s => s.AboutValues, request.AboutValues)
        .Set(s => s.AboutStats, request.AboutStats));

    public Task<SiteSettings> UpdateDeliveryAsync(DeliveryInfoRequest request) => UpdateAsync(Update
        .Set(s => s.DeliveryMethods, request.DeliveryMethods)
        .Set(s => s.DeliveryRates, request.DeliveryRates)
        .Set(s => s.DeliveryNote, request.DeliveryNote));

    private async Task<SiteSettings> UpdateAsync(UpdateDefinition<SiteSettings> update)
    {
        var settings = await db.SiteSettings.FindOneAndUpdateAsync(
            FilterDefinition<SiteSettings>.Empty,
            update.SetOnInsert(s => s.Id, Guid.NewGuid()),
            new FindOneAndUpdateOptions<SiteSettings> { IsUpsert = true, ReturnDocument = ReturnDocument.After });

        await hub.Clients.All.SettingsChanged();
        return settings;
    }
}
