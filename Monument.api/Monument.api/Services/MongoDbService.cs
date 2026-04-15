using MongoDB.Driver;
using Monument.api.Configuration;
using Monument.api.Models;

namespace Monument.api.Services
{
    public class MongoDbService
    {
        private readonly IMongoDatabase _database;

        public MongoDbService(MongoDbSettings settings)
        {
            var client = new MongoClient(settings.ConnectionString);
            _database = client.GetDatabase(settings.DatabaseName);
        }

        public IMongoCollection<Category> Categories =>
            _database.GetCollection<Category>("Categories");

        public IMongoCollection<Material> Materials =>
            _database.GetCollection<Material>("Materials");

        public IMongoCollection<Product> Products =>
            _database.GetCollection<Product>("Products");

        public IMongoCollection<Order> Orders =>
            _database.GetCollection<Order>("Orders");

        public IMongoCollection<SiteSettings> SiteSettings =>
            _database.GetCollection<SiteSettings>("SiteSettings");

        public IMongoCollection<User> Users =>
            _database.GetCollection<User>("Users");

        public IMongoCollection<ContactMessage> ContactMessages =>
            _database.GetCollection<ContactMessage>("ContactMessages");

        public IMongoCollection<ImageDocument> Images =>
            _database.GetCollection<ImageDocument>("Images");
    }
}
