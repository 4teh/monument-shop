# Monument API - Огляд Проекту

## 📋 Загальна Інформація

**Назва:** Monument API  
**Версія:** 1.0.0  
**Технологія:** ASP.NET Core 8.0 Web API  
**База даних:** MongoDB  
**Real-time:** SignalR  

## 🎯 Призначення

REST API для управління каталогом пам'ятників з підтримкою real-time синхронізації через SignalR. Призначений для роботи з React фронтенд додатком.

## 📁 Структура Проекту

```
Monument.Api/
│
├── Configuration/              # Налаштування
│   └── MongoDbSettings.cs     # Конфігурація MongoDB
│
├── Controllers/               # API контролери
│   ├── CategoriesController.cs    # Категорії товарів
│   ├── MaterialsController.cs     # Матеріали
│   ├── ProductsController.cs      # Продукти/пам'ятники
│   ├── OrdersController.cs        # Замовлення
│   └── SettingsController.cs      # Налаштування сайту
│
├── Hubs/                      # SignalR хаби
│   └── DataSyncHub.cs         # Hub для синхронізації даних
│
├── Middleware/                # Middleware компоненти
│   ├── ErrorHandlingMiddleware.cs     # Глобальна обробка помилок
│   └── RequestLoggingMiddleware.cs    # Логування HTTP запитів
│
├── Models/                    # Моделі даних
│   └── Models.cs              # Category, Material, Product, Order, SiteSettings
│
├── Services/                  # Сервіси
│   ├── MongoDbService.cs      # Сервіс для роботи з MongoDB
│   └── DatabaseSeeder.cs      # Seed початкових даних
│
├── Examples/                  # Приклади для фронтенду
│   ├── apiClient.ts           # TypeScript API клієнт
│   ├── signalRService.ts      # SignalR сервіс для React
│   └── README.md              # Документація прикладів
│
├── Postman/                   # Postman колекція
│   └── Monument_API.postman_collection.json
│
├── Program.cs                 # Точка входу додатку
├── Monument.Api.csproj        # Файл проекту
├── appsettings.json           # Конфігурація
├── appsettings.Development.json
│
├── Dockerfile                 # Docker образ
├── docker-compose.yml         # Docker Compose
├── .gitignore                 # Git ignore rules
│
├── start.sh                   # Скрипт запуску (Linux/Mac)
├── start.bat                  # Скрипт запуску (Windows)
│
├── README.md                  # Головна документація
├── DEPLOYMENT.md              # Інструкції розгортання
└── CHANGELOG.md               # Історія змін
```

## 🚀 Основні Функції

### 1. Categories (Категорії)
- CRUD операції
- Підтримка системних категорій (захист від видалення)
- Видимість у каталозі

### 2. Materials (Матеріали)
- CRUD операції
- Зображення та іконки
- Детальні описи

### 3. Products (Продукти)
- CRUD операції
- Зв'язок з категоріями (1:Багато)
- Зв'язок з матеріалами (Багато:Багато)
- Пошук по назві та опису
- Фільтрація по категоріях
- Множинні зображення
- Специфікації товару

### 4. Orders (Замовлення)
- CRUD операції
- Статуси: Pending, InProgress, Completed, Cancelled
- Фільтрація по статусу та датах
- Автоматичний розрахунок totalPrice
- Статистика замовлень
- Зміна статусу (PATCH endpoint)

### 5. Settings (Налаштування)
- Контактна інформація
- Робочі години
- Інформація "Про нас"
- Способи доставки
- Тарифи доставки
- Часткове оновлення (PATCH endpoints)

### 6. SignalR Real-time
- Автоматичні сповіщення про зміни
- Синхронізація між вкладками
- Автоматичне переподключення
- Події: CategoryChanged, MaterialChanged, ProductChanged, OrderChanged, SettingsChanged

## 🔧 Технічні Особливості

### API
- **Префікс маршрутів:** `/api/`
- **Серіалізація:** camelCase JSON
- **Enum формат:** camelCase
- **Swagger:** Доступний на головній сторінці (Development)
- **Health Check:** `/health` endpoint

### База Даних
- **MongoDB** з підтримкою Guid ID
- **Колекції:** Categories, Materials, Products, Orders, SiteSettings
- **Валідація:** Автоматична перевірка зв'язків між сутностями
- **Seed Data:** Автоматичне заповнення початкових даних

### CORS
- Налаштовано для React (localhost:3000, 5173, 5174)
- Підтримка Credentials для SignalR

### Middleware
- **Request Logging:** Автоматичне логування всіх HTTP запитів
- **Error Handling:** Глобальна обробка помилок з відповідями у JSON

## 📦 Залежності

```xml
<PackageReference Include="MongoDB.Driver" Version="2.24.0" />
<PackageReference Include="Microsoft.AspNetCore.SignalR" Version="1.1.0" />
<PackageReference Include="Swashbuckle.AspNetCore" Version="6.5.0" />
```

## 🌐 API Endpoints

| Метод | Endpoint | Опис |
|-------|----------|------|
| GET | `/api/categories` | Всі категорії |
| POST | `/api/categories` | Створити категорію |
| PUT | `/api/categories/{id}` | Оновити категорію |
| DELETE | `/api/categories/{id}` | Видалити категорію |
| GET | `/api/products` | Всі продукти |
| GET | `/api/products?categoryId={guid}` | Продукти за категорією |
| GET | `/api/products/search?query={text}` | Пошук продуктів |
| POST | `/api/products` | Створити продукт |
| GET | `/api/orders` | Всі замовлення |
| GET | `/api/orders/statistics` | Статистика |
| PATCH | `/api/orders/{id}/status` | Змінити статус |
| GET | `/api/settings` | Налаштування сайту |
| PATCH | `/api/settings/contact` | Оновити контакти |

**Повний список:** Див. README.md або Swagger UI

## 🔌 SignalR Hub

**Endpoint:** `/hubs/datasync`

**Події:**
- `CategoryChanged(categoryId, action)`
- `MaterialChanged(materialId, action)`
- `ProductChanged(productId, action)`
- `OrderChanged(orderId, action)`
- `SettingsChanged()`

**Actions:** `created`, `updated`, `deleted`

## 📊 Приклад Використання

### REST API (TypeScript)

```typescript
import { productsAPI } from './apiClient';

// Отримання продуктів
const products = await productsAPI.getAll();

// Пошук
const results = await productsAPI.search("граніт");

// Створення
const newProduct = await productsAPI.create({
  name: "Пам'ятник №1",
  categoryId: "guid...",
  materialIds: ["guid1", "guid2"],
  price: 15000,
  description: "Опис",
  fullDescription: "Детальний опис",
  images: ["/img/1.jpg"]
});
```

### SignalR (React)

```typescript
import { signalRService } from './signalRService';

// Підключення
await signalRService.connect();

// Підписка
signalRService.subscribe('ProductChanged', ({ productId, action }) => {
  console.log(`Product ${productId} was ${action}`);
});
```

## 🐳 Docker

```bash
# Запуск через Docker Compose
docker-compose up -d

# Ручний запуск
docker build -t monument-api .
docker run -p 5000:8080 -p 5001:8081 monument-api
```

## 🧪 Тестування

### Postman
Імпортуйте колекцію з `/Postman/Monument_API.postman_collection.json`

### Unit Tests
```bash
cd Monument.Api.Tests
dotnet test
```

## 📚 Документація

- **README.md** - Головна документація
- **DEPLOYMENT.md** - Інструкції розгортання
- **Examples/README.md** - Приклади клієнтського коду
- **CHANGELOG.md** - Історія змін
- **Swagger UI** - https://localhost:5001 (автоматична документація API)

## 🔐 Security Considerations

- CORS обмежено списком origins
- MongoDB credentials не зберігаються у git
- HTTPS обов'язковий у Production
- Валідація входних даних
- Захист системних категорій

## 🎨 Особливості Інтеграції з React

- **camelCase JSON** - повна сумісність з JS/TS
- **SignalR** - замість BroadcastChannel для міжвкладкової синхронізації
- **TypeScript типи** - надані у Examples/apiClient.ts
- **CORS** - преднастроєний для React dev servers

## 🚦 Запуск Проекту

### Швидкий старт
```bash
# Windows
start.bat

# Linux/macOS
./start.sh
```

### Вручну
```bash
dotnet restore
dotnet run
```

Проект буде доступний за адресою: https://localhost:5001

## 📈 Roadmap

- [ ] Authentication/Authorization
- [ ] Завантаження файлів
- [ ] Email notifications
- [ ] Pagination
- [ ] Кешування
- [ ] Rate limiting
- [ ] API versioning
- [ ] Інтеграційні тести

## 📞 Підтримка

- GitHub Issues
- Email: support@monument.ua

## 📄 Ліцензія

MIT License

---

**Створено для фронтенд додатка на React з підтримкою MongoDB та SignalR**
