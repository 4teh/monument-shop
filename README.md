# Граніт-Сервіс

> **In English:** an online shop of a granite workshop: catalog, cart, orders with tracking and an admin panel with live updates. ASP.NET Core 10, MongoDB, SignalR, JWT; React 19, TypeScript, TanStack Query. Integration, component and end-to-end tests run in GitHub Actions.

Інтернет-магазин гранітної майстерні: каталог, кошик, оформлення й відстеження замовлень, адмін-панель з оновленням у реальному часі.

![Каталог](docs/catalog.png)

![Кошик](docs/cart.png)

## Можливості

**Покупець**
- каталог із категоріями, пошуком і сортуванням
- кошик, який зберігається між візитами, і покупка в 1 клік
- оформлення з вибором доставки та оплати
- статус замовлення за номером і телефоном

**Адміністратор**
- замовлення: статуси, дедлайни, нотатки, шкала часу
- менеджери з доступом лише до замовлень і повідомлень
- товари з фото, категорії, матеріали, повідомлення клієнтів
- контакти, тексти й тарифи сайту без змін у коді
- нові замовлення та повідомлення з'являються без перезавантаження

## Архітектура

```
Monument.api/Monument.api/     API
  Controllers/                 маршрути, доступ і коди відповідей
  Services/                    бізнес-правила та запити до бази
  Contracts/                   тіла запитів і відповідей з валідацією
  Models/, Data/               документи MongoDB, індекси, початкові дані
  Infrastructure/              SignalR-хаб, обробка помилок, ліміти запитів
Monument.api/Monument.api.Tests/  інтеграційні тести на справжній MongoDB
monument.ui/src/               сайт
  pages/, layouts/             маршрути й каркас сторінок
  features/                    каталог, замовлення, адмін-панель
  services/                    HTTP-запити, кеш TanStack Query, SignalR
```

- Ціни й суму замовлення рахує сервер: браузер надсилає лише товари, кількість і суму, яку бачив покупець. Якщо ціни за цей час змінилися, він побачить нову суму й підтвердить ще раз.
- Виконане чи скасоване замовлення закрите: його статус більше не змінюється.
- SignalR-події не містять даних, лише повідомляють, що змінилося. Сайт перечитує ці дані через звичайний API з перевіркою прав.
- Повторно надіслане замовлення (подвійний клік, обрив зв'язку) не дублюється: сайт передає ключ у заголовку `Idempotency-Key`.
- Зміна пароля або вимкнення користувача одразу завершує його сеанси: версія токена перевіряється в кожному запиті.
- Каталог, замовлення й повідомлення віддаються сторінками, пошук і сортування виконує база.
- Відкриті форми та вхід мають ліміт запитів з однієї адреси.
- `/health` показує, що працює сам застосунок, `/health/ready` перевіряє ще й базу.
- Статус замовлення видно лише тому, хто знає і номер, і телефон.

## Технології

| Частина | Стек |
|---|---|
| API | ASP.NET Core 10, SignalR, JWT, BCrypt |
| База | MongoDB |
| Сайт | React 19, TypeScript, Vite, TanStack Query, Tailwind CSS |
| Тести | xUnit, Vitest, Testing Library, Playwright, GitHub Actions |
| Розгортання | Docker, Docker Compose, Render |

## Локальний запуск

Потрібні .NET 10 SDK, Node.js 22 і Docker.

```bash
docker run -d --name monument-mongo -p 127.0.0.1:27017:27017 mongo:8

# API: http://localhost:5000
cd Monument.api/Monument.api
ASPNETCORE_ENVIRONMENT=Development dotnet run --no-launch-profile --urls http://localhost:5000

# Сайт: http://localhost:5173 (в іншому терміналі)
cd monument.ui
npm ci
VITE_API_BASE_URL=http://localhost:5000 npm run dev
```

У режимі Development порожня база наповнюється демо-товарами. Адмін-панель: `/admin`, логін `admin`, пароль `admin123`.

Swagger: http://localhost:5000/swagger.

## Тести

```bash
cd Monument.api && dotnet test   # потрібна MongoDB на localhost:27017
cd monument.ui && npm test
npm run e2e                      # повний шлях покупця у браузері, теж потрібна MongoDB
```

## Розгортання на Render (безкоштовно)

1. У [MongoDB Atlas](https://www.mongodb.com/atlas) створіть безкоштовний кластер і користувача бази. У Network Access дозвольте `0.0.0.0/0`, скопіюйте рядок підключення.
2. У [Render](https://render.com) оберіть **New → Blueprint** і цей репозиторій. Налаштування візьмуться з `render.yaml`.
3. Введіть рядок підключення і пароль адміністратора.

На безкоштовному тарифі сервіс засинає без відвідувачів, тому перше відкриття може тривати близько хвилини.

## Розгортання на власному сервері

```bash
cp .env.example .env   # заповніть домен, ключ і пароль
docker compose up -d --build
```

Якщо `SITE_ADDRESS` є доменом, що веде на цей сервер, HTTPS налаштується автоматично. Резервна копія бази:

```bash
docker compose exec -T mongo mongodump --archive --gzip --db MonumentDB > backup.gz
```
