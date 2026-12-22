using MongoDB.Driver;
using Monument.api.Models;
using System.Security.Cryptography;

namespace Monument.api.Services
{
    public class DatabaseSeeder
    {
        private readonly MongoDbService _mongoDb;
        private const string DevPassword = "admin123";

        private readonly ILogger<DatabaseSeeder> _logger;
        private readonly IConfiguration _configuration;
        private readonly IHostEnvironment _env;

        public DatabaseSeeder(
            MongoDbService mongoDb,
            ILogger<DatabaseSeeder> logger,
            IConfiguration configuration,
            IHostEnvironment env)
        {
            _mongoDb = mongoDb;
            _logger = logger;
            _configuration = configuration;
            _env = env;
        }

        public async Task SeedAsync()
        {
            await SeedUsersAsync();
            await SeedCategoriesAsync();
            await SeedMaterialsAsync();
            await SeedSettingsAsync();
            if (_configuration.GetValue<bool>("Seed:DemoCatalog"))
                await SeedDemoProductsAsync();
            _logger.LogInformation("Database seeding completed");
        }

        private async Task SeedUsersAsync()
        {
            var count = await _mongoDb.Users.CountDocumentsAsync(Builders<User>.Filter.Empty);
            if (count > 0)
            {
                _logger.LogInformation("Users already exist, skipping seed");
                await WarnAboutDefaultPasswordAsync();
                return;
            }

            // Пароль: Admin__Password, інакше admin123 (лише Development) або випадковий
            var configured = _configuration["Admin:Password"];
            var hasConfigured = !string.IsNullOrWhiteSpace(configured);
            var password = hasConfigured ? configured!
                : _env.IsDevelopment() ? DevPassword
                : Convert.ToHexString(RandomNumberGenerator.GetBytes(8)).ToLowerInvariant();

            var adminUser = new User
            {
                Id = Guid.NewGuid(),
                Username = "admin",
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(password),
                Role = UserRole.Admin,
                IsActive = true,
                CreatedAt = DateTime.UtcNow
            };

            await _mongoDb.Users.InsertOneAsync(adminUser);

            if (hasConfigured)
                _logger.LogInformation("Admin user 'admin' created with the password from Admin__Password");
            else
                _logger.LogWarning("Admin user created: username='admin', password='{Password}' - change it after the first login", password);
        }

        private async Task WarnAboutDefaultPasswordAsync()
        {
            if (_env.IsDevelopment())
                return;

            var admin = await _mongoDb.Users.Find(u => u.Username == "admin").FirstOrDefaultAsync();
            if (admin != null && BCrypt.Net.BCrypt.Verify(DevPassword, admin.PasswordHash))
                _logger.LogCritical("User 'admin' still has the publicly known default password. Change it now in the admin panel.");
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
                    Name = "Базальт (зокрема костопільський)",
                    Description = "Глибоко-чорний камінь з ледь помітними сірими вкрапленнями, що створює строгий і елегантний вигляд композиції. За щільністю та міцністю часто перевищує граніт, абсолютно стійкий до атмосферних впливів, не вбирає вологу та зберігає первозданний вигляд десятиліттями.",
                    ImageUrl = string.Empty,
                    IconUrl = string.Empty
                },
                new()
                {
                    Id = Guid.NewGuid(),
                    Name = "Габро",
                    Description = "Насичено-чорний камінь з дрібнозернистою структурою та мінімальними світлими вкрапленнями. Він ідеально полірується до дзеркального блиску, стійкий до механічних пошкоджень і чудово підходить для створення елегантних, вічних монументів.",
                    ImageUrl = string.Empty,
                    IconUrl = string.Empty
                },
                new()
                {
                    Id = Guid.NewGuid(),
                    Name = "Лабрадорит",
                    Description = "Унікальний декоративний камінь з ефектом іризації (блакитні та сині переливи на глибокому чорному фоні). Він відзначається високою щільністю, вогнестійкістю та надзвичайною довговічністю — після полірування ефект іризації та розкішний блиск зберігаються поколіннями за мінімального догляду.",
                    ImageUrl = string.Empty,
                    IconUrl = string.Empty
                },
                new()
                {
                    Id = Guid.NewGuid(),
                    Name = "Покостовський граніт",
                    Description = "Витриманий сірий камінь із природною текстурою, що поєднує стриманість, міцність і надійність. Це класичний матеріал з відмінною морозостійкістю та низьким водопоглинанням; він не покривається цвіллю, не боїться вологи та гарантовано витримує будь-які погодні умови.",
                    ImageUrl = string.Empty,
                    IconUrl = string.Empty
                },
                new()
                {
                    Id = Guid.NewGuid(),
                    Name = "Кишинський граніт",
                    Description = "Теплий червоний відтінок із м’якими вкрапленнями, що додає виробу виразності та благородного вигляду. Завдяки високій щільності та однорідності, цей камінь чудово протистоїть вигоранню на сонці, не руйнується під впливом морозів і зберігає свій насичений колір протягом усього терміну експлуатації.",
                    ImageUrl = string.Empty,
                    IconUrl = string.Empty
                },
                new()
                {
                    Id = Guid.NewGuid(),
                    Name = "Жадківський граніт",
                    Description = "Насичений червоний камінь із глибоким тоном, що підкреслює статусність і емоційну вагу композиції. Порода відрізняється винятковою міцністю на стискання, ідеально піддається обробці та утворює гладку, монолітну поверхню, яка не тьмяніє з роками і витримує найсуворіші зими.",
                    ImageUrl = string.Empty,
                    IconUrl = string.Empty
                },
                new()
                {
                    Id = Guid.NewGuid(),
                    Name = "Лезниківський граніт",
                    Description = "Однорідний червоний камінь із природною глибиною, що виглядає стримано, але дорого та естетично. Вважається одним із найтвердіших червоних гранітів: завдяки своїй дрібнопористій структурі він є надзвичайно стійким до стирання, вологи та будь-яких зовнішніх пошкоджень.",
                    ImageUrl = string.Empty,
                    IconUrl = string.Empty
                },
                new()
                {
                    Id = Guid.NewGuid(),
                    Name = "Човновський граніт",
                    Description = "Зелений камінь із контрастними вкрапленнями, що створює оригінальний вигляд і виділяється серед класики. Окрім високих декоративних властивостей, цей матеріал має чудову стійкість до температурних коливань та природного руйнування, забезпечуючи монументу надійність на віки.",
                    ImageUrl = string.Empty,
                    IconUrl = string.Empty
                }
            };

            await _mongoDb.Materials.InsertManyAsync(materials);
            _logger.LogInformation("Seeded {Count} materials", materials.Count);
        }

        // Демонстраційний каталог: увімкнено в Development або через Seed__DemoCatalog=true
        private async Task SeedDemoProductsAsync()
        {
            if (await _mongoDb.Products.Find(FilterDefinition<Product>.Empty).AnyAsync())
                return;

            var categories = await _mongoDb.Categories.Find(FilterDefinition<Category>.Empty).ToListAsync();
            var materials = await _mongoDb.Materials.Find(FilterDefinition<Material>.Empty).ToListAsync();

            var products = DemoCatalog.Items
                .Select(d => new { Demo = d, Category = categories.Find(c => c.Name == d.Category) })
                .Where(x => x.Category != null)
                .Select(x => new Product
                {
                    Name = x.Demo.Name,
                    CategoryId = x.Category!.Id,
                    MaterialIds = materials.Where(m => m.Name == x.Demo.Material).Select(m => m.Id).ToList(),
                    Price = x.Demo.Price,
                    Description = x.Demo.Description,
                    FullDescription = x.Demo.FullDescription,
                    Images = [$"/demo/{x.Demo.Image}.svg"],
                    Specifications = [$"Розміри: {x.Demo.Size}", $"Матеріал: {x.Demo.Material}", $"Термін виготовлення: {x.Demo.LeadTime}"]
                })
                .ToList();

            if (products.Count == 0)
                return;

            await _mongoDb.Products.InsertManyAsync(products);
            _logger.LogInformation("Seeded {Count} demo products", products.Count);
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
                Address = "м. Костопіль, вул. Прикладна, 123",
                WorkingHoursWeekdays = "Пн-Пт: 9:00 - 18:00",
                WorkingHoursWeekend = "Сб: 10:00 - 16:00, Нд: вихідний",
                AboutHistory = "Граніт-Сервіс — сучасна гранітна майстерня з власним виробництвом у Костополі (Рівненська область), яка спеціалізується на виготовленні пам’ятників, професійній доставці та монтажу на всій території Західної України. Завдяки близькому розташуванню до найбагатших родовищ натурального каменю ми забезпечуємо оперативне виготовлення (від кількох тижнів) та швидку доставку, створюючи надійні надмогильні пам’ятники, що служать поколінням. \r\nМи працюємо виключно з преміум-камінням українського походження — граніт, габро, базальт і лабрадорит, які вирізняються винятковою довговічністю, стійкістю до атмосферних впливів та збереженням вигляду десятиліттями, завдяки чому кожен наш пам’ятник стає вічним символом пам’яті та поваги.",
                AboutValues = new List<AboutValue>
                {
                    new() { Icon = "🎯", Title = "Якість", Description = "Використовуємо міцні довговічні матеріали" },
                    new() { Icon = "🏛️", Title = "Досвід", Description = "Понад 5 років на ринку" },
                    new() { Icon = "💚", Title = "Відповідальність", Description = "Надаємо гарантію на всі вироби" },
                    new() { Icon = "🕊️", Title = "Доставка", Description = "Доставимо безкоштовно по області" }
                },
                AboutStats = new List<AboutStat>
                {
                    new() { Value = "1000+", Label = "Виготовлено пам'ятників" },
                    new() { Value = "5+", Label = "Років досвіду" },
                    new() { Value = "100%", Label = "Задоволених клієнтів" }
                },
                DeliveryMethods = new List<DeliveryMethod>
                {
                    new() { Icon = "🚚", Title = "Доставка по Західній Україні", Description = "Ми доставляємо замовлення до вашого міста по всій території Західної Україні.", Features = "Упаковка, звантаження, монтаж" },
                    new() { Icon = "🏗️", Title = "Монтаж на місці", Description = "Професійний монтаж, виконаний нашими спеціалістами.", Features = "Підготовка місця за необхідності" }
                },
                DeliveryRates = new List<DeliveryRate>
                {
                    new() { Region = "Київ і область", Price = "1000 грн", Time = "1-2 дні" },
                    new() { Region = "Західна Україна", Price = "2000 грн", Time = "2-3 дні" },
                    new() { Region = "Східна Україна", Price = "3000 грн", Time = "3-5 днів" }
                },
                DeliveryNote = "Вартість доставки може змінюватись залежно від габаритів виробу"
            };

            await _mongoDb.SiteSettings.InsertOneAsync(settings);
            _logger.LogInformation("Seeded site settings");
        }
    }
}