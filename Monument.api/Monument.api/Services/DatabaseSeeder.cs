using MongoDB.Driver;
using Monument.api.Models;

namespace Monument.api.Services
{
    public class DatabaseSeeder
    {
        private readonly MongoDbService _mongoDb;
        private readonly ILogger<DatabaseSeeder> _logger;

        public DatabaseSeeder(MongoDbService mongoDb, ILogger<DatabaseSeeder> logger)
        {
            _mongoDb = mongoDb;
            _logger = logger;
        }

        public async Task SeedAsync()
        {
            await SeedUsersAsync();
            await SeedCategoriesAsync();
            await SeedMaterialsAsync();
            await SeedSettingsAsync();
            _logger.LogInformation("Database seeding completed");
        }

        private async Task SeedUsersAsync()
        {
            var count = await _mongoDb.Users.CountDocumentsAsync(Builders<User>.Filter.Empty);
            if (count > 0)
            {
                _logger.LogInformation("Users already exist, skipping seed");
                return;
            }

            var adminUser = new User
            {
                Id = Guid.NewGuid(),
                Username = "admin",
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("admin123"), // ЗМІНІТЬ ПАРОЛЬ!
                Role = UserRole.Admin,
                IsActive = true,
                CreatedAt = DateTime.UtcNow
            };

            await _mongoDb.Users.InsertOneAsync(adminUser);
            _logger.LogWarning("Default admin user created: username='admin', password='admin123' - PLEASE CHANGE!");
        }

        private async Task SeedCategoriesAsync()
        {
            var count = await _mongoDb.Categories.CountDocumentsAsync(Builders<Category>.Filter.Empty);
            if (count > 0)
            {
                _logger.LogInformation("Categories already exist, skipping seed");
                return;
            }

            var categories = new List<Category>
            {
                new() { Id = Guid.NewGuid(), Name = "Не обрано", Icon = "category", IsVisible = false, IsSystem = true },
                new() { Id = Guid.NewGuid(), Name = "Одинарні пам'ятники", Icon = "single_monument", IsVisible = true },
                new() { Id = Guid.NewGuid(), Name = "Подвійні пам'ятники", Icon = "double_monument", IsVisible = true },
                new() { Id = Guid.NewGuid(), Name = "Гранітні огорожі", Icon = "fence", IsVisible = true },
                new() { Id = Guid.NewGuid(), Name = "Елітні пам'ятники", Icon = "premium", IsVisible = true },
                new() { Id = Guid.NewGuid(), Name = "Гранітні хрести на могилу", Icon = "cross", IsVisible = true },
                new() { Id = Guid.NewGuid(), Name = "Індивідуальні пам'ятники", Icon = "custom", IsVisible = true },
                new() { Id = Guid.NewGuid(), Name = "Дитячі пам'ятники", Icon = "child", IsVisible = true },
                new() { Id = Guid.NewGuid(), Name = "Надгробні плити", Icon = "slab", IsVisible = true },
                new() { Id = Guid.NewGuid(), Name = "Пам'ятники для військових", Icon = "military", IsVisible = true },
                new() { Id = Guid.NewGuid(), Name = "Гранітні столи і лавки", Icon = "table_bench", IsVisible = true },
                new() { Id = Guid.NewGuid(), Name = "Ангели на пам'ятник", Icon = "angel", IsVisible = true },
                new() { Id = Guid.NewGuid(), Name = "Гранітні вази", Icon = "vase", IsVisible = true }
            };

            await _mongoDb.Categories.InsertManyAsync(categories);
            _logger.LogInformation("Seeded {Count} categories", categories.Count);
        }

        private async Task SeedMaterialsAsync()
        {
            var count = await _mongoDb.Materials.CountDocumentsAsync(Builders<Material>.Filter.Empty);
            if (count > 0)
            {
                _logger.LogInformation("Materials already exist, skipping seed");
                return;
            }

            var materials = new List<Material>
            {
                new()
                {
                    Id = Guid.NewGuid(),
                    Name = "Базальт",
                    Description = "Глибокий чорний камінь із виразною текстурою, створює строгий і елегантний вигляд композиції",
                    ImageUrl = "/images/materials/basalt.jpg",
                    IconUrl = "/icons/materials/basalt.svg"
                },
                new()
                {
                    Id = Guid.NewGuid(),
                    Name = "Габро",
                    Description = "Насичений темний камінь із контрастними вкрапленнями, додає пам’ятнику солідності та довговічності",
                    ImageUrl = "/images/materials/gabro.jpg",
                    IconUrl = "/icons/materials/gabro.svg"
                },
                new()
                {
                    Id = Guid.NewGuid(),
                    Name = "Лабрадорит",
                    Description = "Ефектний камінь із синім переливом, привертає увагу та підкреслює унікальність виробу",
                    ImageUrl = "/images/materials/labradorite.jpg",
                    IconUrl = "/icons/materials/labradorite.svg"
                },
                new()
                {
                    Id = Guid.NewGuid(),
                    Name = "Покостовський граніт",
                    Description = "Витриманий сірий камінь із природною текстурою, поєднує стриманість, міцність і надійність",
                    ImageUrl = "/images/materials/pokostivskiy.jpg",
                    IconUrl = "/icons/materials/pokostivskiy.svg"
                },
                new()
                {
                    Id = Guid.NewGuid(),
                    Name = "Кишинський граніт",
                    Description = "Теплий червоний відтінок із м’якими вкрапленнями, додає виробу виразності та благородного вигляду",
                    ImageUrl = "/images/materials/kyshynskiy.jpg",
                    IconUrl = "/icons/materials/kyshynskiy.svg"
                },
                new()
                {
                    Id = Guid.NewGuid(),
                    Name = "Жадківський граніт",
                    Description = "Насичений червоний камінь із глибоким тоном, підкреслює статусність і емоційну вагу композиції",
                    ImageUrl = "/images/materials/zhadkivskiy.jpg",
                    IconUrl = "/icons/materials/zhadkivskiy.svg"
                },
                new()
                {
                    Id = Guid.NewGuid(),
                    Name = "Лезниківський граніт",
                    Description = "Однорідний червоний камінь із природною глибиною, виглядає стримано, але дорого та естетично",
                    ImageUrl = "/images/materials/leznikivskiy.jpg",
                    IconUrl = "/icons/materials/leznikivskiy.svg"
                },
                new()
                {
                    Id = Guid.NewGuid(),
                    Name = "Човновський граніт",
                    Description = "Зелений камінь із контрастними вкрапленнями, створює оригінальний вигляд і виділяється серед класики",
                    ImageUrl = "/images/materials/chovnovskiy.jpg",
                    IconUrl = "/icons/materials/chovnovskiy.svg"
                }
            };

            await _mongoDb.Materials.InsertManyAsync(materials);
            _logger.LogInformation("Seeded {Count} materials", materials.Count);
        }

        private async Task SeedSettingsAsync()
        {
            var count = await _mongoDb.SiteSettings.CountDocumentsAsync(Builders<SiteSettings>.Filter.Empty);
            if (count > 0)
            {
                _logger.LogInformation("Settings already exist, skipping seed");
                return;
            }

            var settings = new SiteSettings
            {
                Id = Guid.NewGuid(),
                Phone = "+380 XX XXX XX XX",
                Email = "info@monument.ua",
                Address = "м. Київ, вул. Прикладна, 123",
                WorkingHoursWeekdays = "Пн-Пт: 9:00 - 18:00",
                WorkingHoursWeekend = "Сб: 10:00 - 16:00, Нд: вихідний",
                AboutHistory = "Наша компанія працює на ринку виробництва пам'ятників з 2000 року. За цей час ми виготовили тисячі якісних виробів.",
                AboutValues = new List<AboutValue>
                {
                    new() { Icon = "quality", Title = "Якість", Description = "Використовуємо лише найкращі матеріали" },
                    new() { Icon = "experience", Title = "Досвід", Description = "Понад 5 років на ринку" },
                    new() { Icon = "warranty", Title = "Гарантія", Description = "Надаємо гарантію на всі вироби" }
                },
                AboutStats = new List<AboutStat>
                {
                    new() { Value = "1000+", Label = "Виготовлено пам'ятників" },
                    new() { Value = "5+", Label = "Років досвіду" },
                    new() { Value = "100%", Label = "Задоволених клієнтів" }
                },
                DeliveryMethods = new List<DeliveryMethod>
                {
                    new() { Icon = "truck", Title = "Доставка по Україні", Description = "Доставляємо та встановлюємо на території Західної України", Features = "Упаковка, страхування, монтаж" },
                    new() { Icon = "store", Title = "Самовивіз", Description = "Забрати можна з нашого офісу", Features = "Безкоштовно, консультація" }
                },
                DeliveryRates = new List<DeliveryRate>
                {
                    new() { Region = "Київ і область", Price = "500 грн", Time = "1-2 дні" },
                    new() { Region = "Західна Україна", Price = "800 грн", Time = "2-3 дні" },
                    new() { Region = "Східна Україна", Price = "1000 грн", Time = "3-5 днів" }
                },
                DeliveryNote = "Вартість доставки може змінюватись залежно від габаритів виробу"
            };

            await _mongoDb.SiteSettings.InsertOneAsync(settings);
            _logger.LogInformation("Seeded site settings");
        }
    }
}