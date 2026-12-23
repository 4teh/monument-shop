using MongoDB.Bson;
using MongoDB.Driver;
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
