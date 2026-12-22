# Monument API

ASP.NET Core Web API для управління каталогом пам'ятників з підтримкою MongoDB та SignalR для синхронізації даних у реальному часі.

## Технології

- **ASP.NET Core 10.0** - фреймворк для Web API
- **MongoDB** - NoSQL база даних
- **SignalR** - WebSocket для real-time синхронізації
- **JWT** - автентифікація та авторизація
- **BCrypt** - хешування паролів
- **Swagger** - документація API

## Встановлення

### Передумови

1. .NET 10.0 SDK
2. MongoDB (локально або у Docker)

### Запуск MongoDB через Docker

```bash
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

### Запуск проекту

```bash
cd Monument.Api
dotnet restore
dotnet run
```

API буде доступне за адресою: `https://localhost:5001` або `http://localhost:5000`

Swagger UI: `https://localhost:5001` (у Development режимі)

## Структура проекту

```
Monument.Api/
├── Configuration/          # Налаштування (MongoDB)
├── Controllers/           # API контролери
│   ├── CategoriesController.cs
│   ├── MaterialsController.cs
│   ├── ProductsController.cs
│   ├── OrdersController.cs
│   └── SettingsController.cs
├── Hubs/                  # SignalR хаби
│   └── DataSyncHub.cs
├── Models/                # Моделі даних
│   └── Models.cs
├── Services/              # Сервіси
│   └── MongoDbService.cs
├── Program.cs             # Точка входу
└── appsettings.json       # Конфігурація
```

## API Endpoints

Всі маршрути мають префікс `/api/`

### Categories (Категорії)

- `GET /api/categories` - отримати всі категорії
- `GET /api/categories/{id}` - отримати категорію за ID
- `POST /api/categories` - створити нову категорію
- `PUT /api/categories/{id}` - оновити категорію
- `DELETE /api/categories/{id}` - видалити категорію

### Materials (Матеріали)

- `GET /api/materials` - отримати всі матеріали
- `GET /api/materials/{id}` - отримати матеріал за ID
- `POST /api/materials` - створити новий матеріал
- `PUT /api/materials/{id}` - оновити матеріал
- `DELETE /api/materials/{id}` - видалити матеріал

### Products (Продукти)

- `GET /api/products` - отримати всі продукти
- `GET /api/products?categoryId={guid}` - фільтрація за категорією
- `GET /api/products/{id}` - отримати продукт за ID
- `GET /api/products/search?query={text}` - пошук продуктів
- `POST /api/products` - створити новий продукт
- `PUT /api/products/{id}` - оновити продукт
- `DELETE /api/products/{id}` - видалити продукт

### Orders (Замовлення)

- `GET /api/orders` - отримати всі замовлення
- `GET /api/orders?status={status}` - фільтрація за статусом
- `GET /api/orders?startDate={date}&endDate={date}` - фільтрація за датою
- `GET /api/orders/{id}` - отримати замовлення за ID
- `GET /api/orders/statistics` - статистика замовлень
- `GET /api/orders/track?number={number}&phone={phone}` - статус замовлення для клієнта
- `POST /api/orders` - створити нове замовлення
- `PUT /api/orders/{id}` - оновити замовлення
- `PATCH /api/orders/{id}/status` - оновити статус замовлення
- `DELETE /api/orders/{id}` - видалити замовлення

### Settings (Налаштування)

- `GET /api/settings` - отримати налаштування сайту
- `PUT /api/settings` - оновити всі налаштування
- `PATCH /api/settings/contact` - оновити контактну інформацію
- `PATCH /api/settings/about` - оновити інформацію "Про нас"
- `PATCH /api/settings/delivery` - оновити інформацію про доставку

### Authentication (Автентифікація)

- `POST /api/auth/login` - вхід (отримання JWT токену)
- `POST /api/auth/register` - реєстрація нового адміністратора (тільки Admin)
- `GET /api/auth/profile` - отримати профіль користувача
- `POST /api/auth/change-password` - зміна пароля
- `GET /api/auth/users` - список користувачів (тільки Admin)
- `PATCH /api/auth/users/{id}/toggle-active` - активація/деактивація (тільки Admin)

### Health Check

- `GET /health` - перевірка стану API

## SignalR Hub

WebSocket endpoint: `/hubs/datasync`

### Події, що надсилаються сервером:

- `CategoryChanged(categoryId, action)` - зміна категорії
- `MaterialChanged(materialId, action)` - зміна матеріалу
- `ProductChanged(productId, action)` - зміна продукту
- `OrderChanged(orderId, action)` - зміна замовлення
- `SettingsChanged()` - зміна налаштувань

**Actions**: `created`, `updated`, `deleted`

## Приклад підключення до SignalR (React)

```typescript
import * as signalR from "@microsoft/signalr";

const connection = new signalR.HubConnectionBuilder()
  .withUrl("https://localhost:5001/hubs/datasync")
  .withAutomaticReconnect()
  .build();

connection.on("ProductChanged", (productId: string, action: string) => {
  console.log(`Product ${productId} was ${action}`);
  // Оновити стан додатку
});

await connection.start();
```

## Формат JSON

API використовує **camelCase** для всіх полів JSON:

```json
{
  "id": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
  "name": "Пам'ятник №1",
  "categoryId": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
  "materialIds": ["guid1", "guid2"],
  "price": 15000.50,
  "description": "Опис",
  "fullDescription": "Повний опис",
  "images": ["url1", "url2"],
  "color": "#FFFFFF",
  "specifications": ["spec1", "spec2"]
}
```

## 🔐 Автентифікація

### Перший вхід

При першому запуску автоматично створюється адміністратор:
- **Username:** `admin`
- **Password:** значення змінної `Admin__Password`. Якщо її не задано: `admin123` у Development, а в production випадковий пароль, який один раз виводиться в лог

⚠️ **ОБОВ'ЯЗКОВО змініть пароль одразу після першого входу!**

### Отримання токену

```bash
curl -X POST https://localhost:5001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'
```

Відповідь:
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "username": "admin",
  "role": "admin"
}
```

### Використання токену

Додайте токен до заголовка `Authorization`:

```bash
curl -X POST https://localhost:5001/api/products \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{...}'
```

**Детальна документація:** Див. [AUTHENTICATION.md](AUTHENTICATION.md)

## Enum Values

### OrderStatus

- `pending` - Очікує обробки
- `inProgress` - В процесі виконання
- `completed` - Завершено
- `cancelled` - Скасовано

## CORS

API налаштовано для роботи з React додатками на:
- `http://localhost:3000`
- `http://localhost:5173`
- `http://localhost:5174`

Для зміни дозволених origins відредагуйте `Program.cs`.

## MongoDB Колекції

- **Categories** - категорії продуктів
- **Materials** - матеріали
- **Products** - продукти/пам'ятники
- **Orders** - замовлення
- **SiteSettings** - налаштування сайту (одна запис)

## Валідація

- Продукти перевіряють існування категорії та матеріалів
- Системні категорії не можна видалити (`isSystem: true`)
- При створенні замовлення автоматично розраховується `totalPrice`
- Enum значення приводяться до camelCase

## Розробка

### Додавання нового контролера

1. Створіть контролер у `/Controllers/`
2. Додайте атрибут `[Route("api/[controller]")]`
3. Впроваджуйте `MongoDbService` та `IHubContext<DataSyncHub>`
4. Використовуйте SignalR для сповіщень про зміни

### Налаштування MongoDB

Відредагуйте `appsettings.json`:

```json
{
  "MongoDb": {
    "ConnectionString": "mongodb://localhost:27017",
    "DatabaseName": "YourDatabase"
  }
}
```

## Deployment

### Production appsettings

Створіть `appsettings.Production.json`:

```json
{
  "MongoDb": {
    "ConnectionString": "mongodb://your-production-server:27017",
    "DatabaseName": "MonumentDB_Prod"
  }
}
```

### Docker

```dockerfile
FROM mcr.microsoft.com/dotnet/aspnet:8.0
WORKDIR /app
COPY bin/Release/net8.0/publish/ .
ENTRYPOINT ["dotnet", "Monument.Api.dll"]
```

## Ліцензія

MIT
