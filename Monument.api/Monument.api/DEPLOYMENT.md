# Monument API - Інструкції для розгортання

## Локальна розробка

### Передумови

1. .NET 10.0 SDK: https://dotnet.microsoft.com/download
2. MongoDB (локально або через Docker)
3. Visual Studio 2022 / VS Code / Rider (опціонально)

### Швидкий старт

#### Windows
```bash
start.bat
```

#### Linux/macOS
```bash
chmod +x start.sh
./start.sh
```

#### Вручну
```bash
# 1. Запуск MongoDB
docker run -d -p 27017:27017 --name mongodb mongo:latest

# 2. Відновлення пакетів
dotnet restore

# 3. Запуск
dotnet run
```

API буде доступне за адресою: https://localhost:5001

---

## Docker Deployment

### Використання Docker Compose (рекомендовано)

`docker-compose.yml` лежить у корені репозиторію і запускає базу, API та сайт.
Інструкція: [README](../../README.md#розгортання-на-сервері).

### Ручний Docker build

```bash
# Build образу
docker build -t monument-api:latest .

# Запуск контейнера
docker run -d \
  -p 5000:8080 \
  -p 5001:8081 \
  -e MongoDb__ConnectionString="mongodb://host.docker.internal:27017" \
  -e MongoDb__DatabaseName="MonumentDB" \
  --name monument-api \
  monument-api:latest
```

---

## Production Deployment

### 1. Azure App Service + Azure Cosmos DB (MongoDB API)

#### Налаштування Cosmos DB

1. Створіть Cosmos DB акаунт з MongoDB API
2. Отримайте Connection String
3. Налаштуйте firewall rules

#### Deployment до App Service

```bash
# Azure CLI
az login

# Створення Resource Group
az group create --name monument-rg --location westeurope

# Створення App Service Plan
az appservice plan create \
  --name monument-plan \
  --resource-group monument-rg \
  --sku B1 \
  --is-linux

# Створення Web App
az webapp create \
  --name monument-api \
  --resource-group monument-rg \
  --plan monument-plan \
  --runtime "DOTNETCORE:8.0"

# Налаштування Connection String
az webapp config appsettings set \
  --name monument-api \
  --resource-group monument-rg \
  --settings MongoDb__ConnectionString="YOUR_COSMOS_CONNECTION_STRING"

# Deploy
dotnet publish -c Release
cd bin/Release/net8.0/publish
zip -r app.zip .
az webapp deployment source config-zip \
  --resource-group monument-rg \
  --name monument-api \
  --src app.zip
```

### 2. AWS Elastic Beanstalk + MongoDB Atlas

#### Налаштування MongoDB Atlas

1. Створіть кластер на https://www.mongodb.com/cloud/atlas
2. Налаштуйте Network Access (IP Whitelist)
3. Створіть Database User
4. Отримайте Connection String

#### Deployment до Elastic Beanstalk

```bash
# Встановіть EB CLI
pip install awsebcli

# Ініціалізація
eb init -p "64bit Amazon Linux 2 v2.6.6 running .NET Core" monument-api

# Створення середовища
eb create monument-api-env

# Налаштування змінних середовища
eb setenv MongoDb__ConnectionString="YOUR_ATLAS_CONNECTION_STRING"

# Deploy
dotnet publish -c Release -o ./publish
cd publish
eb deploy
```

### 3. Google Cloud Run + MongoDB Atlas

```bash
# Build Docker image
gcloud builds submit --tag gcr.io/YOUR_PROJECT/monument-api

# Deploy до Cloud Run
gcloud run deploy monument-api \
  --image gcr.io/YOUR_PROJECT/monument-api \
  --platform managed \
  --region europe-west1 \
  --allow-unauthenticated \
  --set-env-vars MongoDb__ConnectionString="YOUR_ATLAS_CONNECTION_STRING"
```

### 4. DigitalOcean App Platform

1. Підключіть GitHub repository
2. Виберіть "Web Service"
3. Додайте Environment Variables:
   - `MongoDb__ConnectionString`
   - `MongoDb__DatabaseName`
4. Deploy автоматично

### 5. Heroku

```bash
# Встановіть Heroku CLI
heroku login

# Створення app
heroku create monument-api

# Додавання MongoDB addon
heroku addons:create mongolab:sandbox

# Налаштування buildpack
heroku buildpacks:set jincod/dotnetcore

# Deploy
git push heroku main
```

---

## Environment Variables (Production)

Створіть `appsettings.Production.json`:

```json
{
  "Logging": {
    "LogLevel": {
      "Default": "Warning",
      "Microsoft.AspNetCore": "Warning"
    }
  },
  "MongoDb": {
    "ConnectionString": "mongodb+srv://user:password@cluster.mongodb.net",
    "DatabaseName": "MonumentDB_Prod"
  },
  "AllowedHosts": "yourdomain.com"
}
```

**Або через змінні середовища:**

```bash
export MongoDb__ConnectionString="mongodb+srv://..."
export MongoDb__DatabaseName="MonumentDB_Prod"
export Jwt__SecretKey="..."        # openssl rand -hex 32
export Admin__Password="..."       # лише для першого запуску на порожній базі
export ALLOWED_ORIGINS="https://yourdomain.com"  # якщо сайт на іншому домені, ніж API
export ASPNETCORE_ENVIRONMENT="Production"
```

---

## HTTPS Configuration

### Development Certificate

```bash
dotnet dev-certs https --trust
```

### Production Certificate (Let's Encrypt)

#### Nginx Reverse Proxy

```nginx
server {
    listen 80;
    server_name yourdomain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name yourdomain.com;

    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

---

## Performance Optimization

### 1. MongoDB Indexes

```javascript
// Підключіться до MongoDB
use MonumentDB

// Створення індексів
db.Products.createIndex({ "name": "text", "description": "text" })
db.Products.createIndex({ "categoryId": 1 })
db.Products.createIndex({ "price": 1 })
db.Orders.createIndex({ "status": 1 })
db.Orders.createIndex({ "date": -1 })
db.Orders.createIndex({ "customerPhone": 1 })
```

### 2. Додайте Response Caching

```csharp
// Program.cs
builder.Services.AddResponseCaching();

app.UseResponseCaching();

// У контролері
[ResponseCache(Duration = 60)]
public async Task<ActionResult<List<Category>>> GetAll()
```

### 3. Connection Pooling

```json
{
  "MongoDb": {
    "ConnectionString": "mongodb://localhost:27017?maxPoolSize=50&minPoolSize=10"
  }
}
```

---

## Monitoring

### Application Insights (Azure)

```bash
dotnet add package Microsoft.ApplicationInsights.AspNetCore
```

```csharp
// Program.cs
builder.Services.AddApplicationInsightsTelemetry();
```

### Health Checks

```bash
# Перевірка стану
curl https://yourapi.com/health

# Очікуваний результат:
# {"status":"healthy","timestamp":"2024-03-18T..."}
```

### Logging

```bash
# Перегляд логів (Docker)
docker logs -f monument-api

# Перегляд логів (systemd)
journalctl -u monument-api -f
```

---

## Security Checklist

- [ ] Змінити MongoDB credentials
- [ ] Налаштувати HTTPS
- [ ] Обмежити CORS origins
- [ ] Додати Authentication/Authorization
- [ ] Налаштувати Rate Limiting
- [ ] Використовувати secrets manager (не зберігати паролі у git)
- [ ] Регулярні backups MongoDB
- [ ] Налаштувати firewall rules
- [ ] Моніторинг та alerting
- [ ] Валідація input даних

---

## Backup Strategy

### MongoDB Backup

```bash
# Manual backup
mongodump --uri="mongodb://localhost:27017/MonumentDB" --out=/backup/$(date +%Y%m%d)

# Restore
mongorestore --uri="mongodb://localhost:27017/MonumentDB" /backup/20240318

# Automated backup (cron)
0 2 * * * mongodump --uri="mongodb://localhost:27017/MonumentDB" --out=/backup/$(date +\%Y\%m\%d)
```

### MongoDB Atlas Automated Backups

1. Увімкніть Continuous Backup у Atlas
2. Налаштуйте Snapshot Schedule
3. Встановіть Retention Policy

---

## Troubleshooting

### MongoDB Connection Failed

```bash
# Перевірка чи MongoDB запущено
docker ps | grep mongo

# Перевірка connection string
mongo "mongodb://localhost:27017"

# Перевірка firewall
telnet localhost 27017
```

### SignalR Not Working

```csharp
// Перевірте CORS
app.UseCors("AllowReactApp");

// Переконайтесь що WebSockets enabled (Azure)
az webapp config set --name monument-api --resource-group monument-rg --web-sockets-enabled true
```

### High Memory Usage

```bash
# Обмеження пам'яті (Docker)
docker run --memory="512m" monument-api

# MongoDB memory limit
mongod --wiredTigerCacheSizeGB 0.5
```

---

## Support

Для питань та підтримки:
- Email: support@monument.ua
- GitHub Issues: https://github.com/yourorg/monument-api/issues
