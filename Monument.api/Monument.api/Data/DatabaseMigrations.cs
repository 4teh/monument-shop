using MongoDB.Bson;
using MongoDB.Driver;
using Monument.Api.Models;

namespace Monument.Api.Data;

/// <summary>Brings documents saved by older versions to the current format. Safe to run on every start.</summary>
public class DatabaseMigrations(MongoContext db, ILogger<DatabaseMigrations> logger)
{
    // The numbers that used to be stored. This order must stay even if the enum changes.
    private static readonly OrderStatus[] StatusByNumber =
        [OrderStatus.Pending, OrderStatus.InProgress, OrderStatus.Completed, OrderStatus.Cancelled];

    public async Task RunAsync()
    {
        for (var number = 0; number < StatusByNumber.Length; number++)
        {
            var result = await db.Orders.UpdateManyAsync(
                new BsonDocument("status", number),
                Builders<Order>.Update.Set(o => o.Status, StatusByNumber[number]));

            if (result.ModifiedCount > 0)
                logger.LogInformation("Status {Status} is now stored as text in {Count} orders", StatusByNumber[number], result.ModifiedCount);
        }
    }
}
