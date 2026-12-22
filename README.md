# monument-site

Сайт гранітної майстерні: каталог, замовлення, контактна форма та адмін-панель.

- `Monument.api` — ASP.NET Core 10, MongoDB, SignalR
- `monument.ui` — React, TypeScript, Vite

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

Адмін-панель: `/admin`. У режимі Development на порожній базі логін `admin`, пароль `admin123`.

## Розгортання на сервері

Потрібен будь-який сервер із Docker. База, API і сайт запускаються разом:

```bash
cp .env.example .env   # заповніть домен, ключ і пароль
docker compose up -d --build
```

Якщо в `SITE_ADDRESS` вказано домен, що веде на цей сервер, HTTPS налаштується автоматично.
Дані зберігаються у томі `mongo-data`. Резервна копія:

```bash
docker compose exec -T mongo mongodump --archive --gzip --db MonumentDB > backup.gz
```

Після першого входу заповніть телефон, адресу й тарифи у вкладці «Налаштування»: початкові значення є лише заглушками.
