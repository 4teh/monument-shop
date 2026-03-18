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
            new()
            {
                Id = Guid.NewGuid(),
                Name = "Не обрано",
                Icon = "category",
                IsVisible = false,
                IsSystem = true
            },
            new()
            {
                Id = Guid.NewGuid(),
                Name = "Вертикальні пам'ятники",
                Icon = "monument",
                IsVisible = true
            },
            new()
            {
                Id = Guid.NewGuid(),
                Name = "Горизонтальні пам'ятники",
                Icon = "horizontal_monument",
                IsVisible = true
            },
            new()
            {
                Id = Guid.NewGuid(),
                Name = "Комплекси",
                Icon = "complex",
                IsVisible = true
            },
            new()
            {
                Id = Guid.NewGuid(),
                Name = "Хрести",
                Icon = "cross",
                IsVisible = true
            },
            new()
            {
                Id = Guid.NewGuid(),
                Name = "Дитячі пам'ятники",
                Icon = "child",
                IsVisible = true
            }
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
                Name = "Граніт Габро",
                Description = "Чорний граніт найвищої якості",
                ImageUrl = "/images/materials/gabro.jpg",
                IconUrl = "/icons/materials/gabro.svg"
            },
            new()
            {
                Id = Guid.NewGuid(),
                Name = "Граніт Лезниківський",
                Description = "Сірий граніт з червоними вкрапленнями",
                ImageUrl = "/images/materials/leznikivskiy.jpg",
                IconUrl = "/icons/materials/leznikivskiy.svg"
            },
            new()
            {
                Id = Guid.NewGuid(),
                Name = "Граніт Покостівський",
                Description = "Червоно-коричневий граніт",
                ImageUrl = "/images/materials/pokostivskiy.jpg",
                IconUrl = "/icons/materials/pokostivskiy.svg"
            },
            new()
            {
                Id = Guid.NewGuid(),
                Name = "Мармур білий",
                Description = "Натуральний білий мармур",
                ImageUrl = "/images/materials/marble-white.jpg",
                IconUrl = "/icons/materials/marble-white.svg"
            },
            new()
            {
                Id = Guid.NewGuid(),
                Name = "Лабрадорит",
                Description = "Чорний камінь з синіми переливами",
                ImageUrl = "/images/materials/labradorite.jpg",
                IconUrl = "/icons/materials/labradorite.svg"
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
                new()
                {
                    Icon = "quality",
                    Title = "Якість",
                    Description = "Використовуємо лише найкращі матеріали"
                },
                new()
                {
                    Icon = "experience",
                    Title = "Досвід",
                    Description = "Понад 20 років на ринку"
                },
                new()
                {
                    Icon = "warranty",
                    Title = "Гарантія",
                    Description = "Надаємо гарантію на всі вироби"
                }
            },
                AboutStats = new List<AboutStat>
            {
                new() { Value = "5000+", Label = "Виготовлено пам'ятників" },
                new() { Value = "20+", Label = "Років досвіду" },
                new() { Value = "100%", Label = "Задоволених клієнтів" }
            },
                DeliveryMethods = new List<DeliveryMethod>
            {
                new()
                {
                    Icon = "truck",
                    Title = "Доставка по Україні",
                    Description = "Відправляємо замовлення в усі регіони",
                    Features = "Упаковка, страхування, монтаж"
                },
                new()
                {
                    Icon = "store",
                    Title = "Самовивіз",
                    Description = "Забрати можна з нашого офісу",
                    Features = "Безкоштовно, консультація"
                }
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
