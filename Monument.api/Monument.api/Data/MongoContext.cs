using Microsoft.Extensions.Options;
using MongoDB.Bson;
using MongoDB.Bson.Serialization;
using MongoDB.Bson.Serialization.Conventions;
using MongoDB.Bson.Serialization.Serializers;
using MongoDB.Driver;
using Monument.Api.Configuration;
using Monument.Api.Models;
using System.Linq.Expressions;
using System.Text.RegularExpressions;

namespace Monument.Api.Data;

public class MongoContext
{
    private readonly IMongoDatabase _database;

    static MongoContext()
    {
        BsonSerializer.TryRegisterSerializer(new GuidSerializer(BsonType.String));
        ConventionRegistry.Register(
            "Monument",
            new ConventionPack { new CamelCaseElementNameConvention(), new IgnoreExtraElementsConvention(true) },
            type => type.Namespace == typeof(Order).Namespace);
    }

    public MongoContext(IOptions<MongoDbSettings> settings)
    {
        _database = new MongoClient(settings.Value.ConnectionString).GetDatabase(settings.Value.DatabaseName);
    }

    public IMongoCollection<Category> Categories => _database.GetCollection<Category>("Categories");
    public IMongoCollection<Material> Materials => _database.GetCollection<Material>("Materials");
    public IMongoCollection<Product> Products => _database.GetCollection<Product>("Products");
    public IMongoCollection<Order> Orders => _database.GetCollection<Order>("Orders");
    public IMongoCollection<SiteSettings> SiteSettings => _database.GetCollection<SiteSettings>("SiteSettings");
    public IMongoCollection<User> Users => _database.GetCollection<User>("Users");
    public IMongoCollection<ContactMessage> ContactMessages => _database.GetCollection<ContactMessage>("ContactMessages");
    public IMongoCollection<PhoneCode> PhoneCodes => _database.GetCollection<PhoneCode>("PhoneCodes");
    public IMongoCollection<CustomerAccount> CustomerAccounts => _database.GetCollection<CustomerAccount>("CustomerAccounts");
    public IMongoCollection<ImageDocument> Images => _database.GetCollection<ImageDocument>("Images");

    public Task PingAsync(CancellationToken cancellationToken) =>
        _database.RunCommandAsync<BsonDocument>(new BsonDocument("ping", 1), cancellationToken: cancellationToken);

    public async Task CreateIndexesAsync()
    {
        await Users.Indexes.CreateOneAsync(new CreateIndexModel<User>(
            Builders<User>.IndexKeys.Ascending(u => u.Username),
            new CreateIndexOptions { Unique = true, Collation = CaseInsensitive }));

        // Partial: orders created before the cart existed have no number.
        await Orders.Indexes.CreateOneAsync(new CreateIndexModel<Order>(
            Builders<Order>.IndexKeys.Ascending(o => o.Number),
            new CreateIndexOptions<Order>
            {
                Unique = true,
                PartialFilterExpression = Builders<Order>.Filter.Gt(o => o.Number, string.Empty)
            }));

        await Orders.Indexes.CreateOneAsync(new CreateIndexModel<Order>(
            Builders<Order>.IndexKeys.Ascending(o => o.IdempotencyKey),
            new CreateIndexOptions<Order>
            {
                Unique = true,
                PartialFilterExpression = Builders<Order>.Filter.Gt(o => o.IdempotencyKey, string.Empty)
            }));

        // Sparse: most orders are not paid online.
        await Orders.Indexes.CreateOneAsync(new CreateIndexModel<Order>(
            "{ 'payments._id': 1 }", new CreateIndexOptions { Sparse = true }));

        await Orders.Indexes.CreateOneAsync(new CreateIndexModel<Order>(
            Builders<Order>.IndexKeys.Ascending(o => o.CustomerPhoneKey).Descending(o => o.Date)));
        await PhoneCodes.Indexes.CreateOneAsync(new CreateIndexModel<PhoneCode>(
            Builders<PhoneCode>.IndexKeys.Ascending(c => c.DeleteAt), new CreateIndexOptions { ExpireAfter = TimeSpan.Zero }));

        await Products.Indexes.CreateOneAsync(new CreateIndexModel<Product>(
            Builders<Product>.IndexKeys.Ascending(p => p.CategoryId)));

        // Sparse: images of the catalog have no order.
        await Images.Indexes.CreateOneAsync(new CreateIndexModel<ImageDocument>(
            Builders<ImageDocument>.IndexKeys.Ascending(i => i.OrderId), new CreateIndexOptions { Sparse = true }));
        await Orders.Indexes.CreateOneAsync(new CreateIndexModel<Order>(
            Builders<Order>.IndexKeys.Descending(o => o.Date)));
        await ContactMessages.Indexes.CreateOneAsync(new CreateIndexModel<ContactMessage>(
            Builders<ContactMessage>.IndexKeys.Descending(m => m.CreatedAt)));
    }

    /// <summary>A case-insensitive search for a part of a text field.</summary>
    public static FilterDefinition<T> Contains<T>(Expression<Func<T, object>> field, string text) =>
        Builders<T>.Filter.Regex(field, new BsonRegularExpression(Regex.Escape(text.Trim()), "i"));

    public static readonly Collation Ukrainian = new("uk");
    public static readonly Collation CaseInsensitive = new("en", strength: CollationStrength.Secondary);
}
