using MongoDB.Bson;
using MongoDB.Driver;
using MongoDB.Driver.Linq;
using Monument.Api.Models;
using System.Linq.Expressions;

namespace Monument.Api.Data;

/// <summary>Brings documents saved by older versions to the current format. Safe to run on every start.</summary>
public class DatabaseMigrations(MongoContext db, ILogger<DatabaseMigrations> logger)
{
    // The numbers that used to be stored. The order here must stay even if the enums change.
    private static readonly OrderStatus[] StatusByNumber =
        [OrderStatus.Pending, OrderStatus.InProgress, OrderStatus.Completed, OrderStatus.Cancelled];
    private static readonly UserRole[] RoleByNumber = [UserRole.Admin, UserRole.Manager];

    public async Task RunAsync()
    {
        await StoreAsTextAsync(db.Orders, o => o.Status, StatusByNumber);
        await StoreAsTextAsync(db.Users, u => u.Role, RoleByNumber);
        await AddPhoneKeysAsync();
        await ReplaceTrackingPageInTextsAsync();
    }

    private async Task AddPhoneKeysAsync()
    {
        var orders = await db.Orders.Find(o => o.CustomerPhoneKey == null).Project(o => new { o.Id, o.CustomerPhone }).ToListAsync();
        if (orders.Count == 0)
            return;

        await db.Orders.BulkWriteAsync(orders.Select(order => new UpdateOneModel<Order>(
            Builders<Order>.Filter.Eq(o => o.Id, order.Id),
            Builders<Order>.Update.Set(o => o.CustomerPhoneKey, PhoneNumber.Normalize(order.CustomerPhone)))));
        logger.LogInformation("The phone key is added to {Count} orders", orders.Count);
    }

    /// <summary>The account replaced the page «Статус замовлення». Texts the administrator has changed stay as they are.</summary>
    private async Task ReplaceTrackingPageInTextsAsync()
    {
        await db.SiteSettings.UpdateManyAsync(
            s => s.OrderSteps.Any(step => step.Description == "Майстерня береться за роботу. Її стан видно на сторінці «Статус замовлення»."),
            Builders<SiteSettings>.Update.Set(s => s.OrderSteps.FirstMatchingElement().Description, SeedData.ProductionStep));
        await db.SiteSettings.UpdateManyAsync(
            s => s.Questions.Any(q => q.Answer == "Відкрийте «Статус замовлення» та введіть номер замовлення й телефон, який ви вказали."),
            Builders<SiteSettings>.Update.Set(s => s.Questions.FirstMatchingElement().Answer, SeedData.OrderStatusAnswer));
    }

    private async Task StoreAsTextAsync<T, TEnum>(IMongoCollection<T> collection, Expression<Func<T, TEnum>> field, TEnum[] byNumber)
        where TEnum : struct, Enum
    {
        var name = new ExpressionFieldDefinition<T, TEnum>(field)
            .Render(new(collection.DocumentSerializer, collection.Settings.SerializerRegistry)).FieldName;

        for (var number = 0; number < byNumber.Length; number++)
        {
            var result = await collection.UpdateManyAsync(new BsonDocument(name, number), Builders<T>.Update.Set(field, byNumber[number]));
            if (result.ModifiedCount > 0)
                logger.LogInformation("{Field} {Value} is now stored as text in {Count} documents", name, byNumber[number], result.ModifiedCount);
        }
    }
}
