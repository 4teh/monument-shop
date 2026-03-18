# Автентифікація та Авторизація

## 🔐 Огляд системи безпеки

Monument API використовує **JWT (JSON Web Tokens)** для автентифікації та авторизації адміністраторів.

### Ролі користувачів:
- **Admin** - повний доступ (створення, редагування, видалення)
- **Manager** - обмежений доступ (може бути налаштовано за потребою)

## 📋 Структура захисту

### Публічні ендпоінти (без автентифікації):
- `GET /api/categories` - перегляд категорій
- `GET /api/materials` - перегляд матеріалів
- `GET /api/products` - перегляд продуктів
- `GET /api/products/search` - пошук продуктів
- `GET /api/settings` - налаштування сайту
- `POST /api/orders` - створення замовлення (для клієнтів)

### Захищені ендпоінти (потрібна автентифікація):

#### Тільки для Admin:
- `POST /api/categories` - створення категорії
- `PUT /api/categories/{id}` - редагування категорії
- `DELETE /api/categories/{id}` - видалення категорії
- `POST /api/materials` - створення матеріалу
- `PUT /api/materials/{id}` - редагування матеріалу
- `DELETE /api/materials/{id}` - видалення матеріалу
- `POST /api/products` - створення продукту
- `PUT /api/products/{id}` - редагування продукту
- `DELETE /api/products/{id}` - видалення продукту
- `PUT /api/orders/{id}` - редагування замовлення
- `PATCH /api/orders/{id}/status` - зміна статусу
- `DELETE /api/orders/{id}` - видалення замовлення
- `PUT /api/settings` - оновлення налаштувань
- `POST /api/auth/register` - реєстрація нового користувача

#### Для всіх авторизованих:
- `GET /api/orders` - перегляд замовлень
- `GET /api/orders/statistics` - статистика
- `GET /api/auth/profile` - профіль користувача
- `POST /api/auth/change-password` - зміна пароля

## 🚀 API Ендпоінти для автентифікації

### 1. Логін (отримання токену)

```http
POST /api/auth/login
Content-Type: application/json

{
  "username": "admin",
  "password": "your-password"
}
```

**Відповідь:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "username": "admin",
  "role": "admin"
}
```

### 2. Реєстрація нового адміністратора (тільки для Admin)

```http
POST /api/auth/register
Authorization: Bearer {your-token}
Content-Type: application/json

{
  "username": "newadmin",
  "password": "securepassword123",
  "role": "Admin"
}
```

### 3. Отримання профілю

```http
GET /api/auth/profile
Authorization: Bearer {your-token}
```

**Відповідь:**
```json
{
  "id": "guid...",
  "username": "admin",
  "role": "admin",
  "createdAt": "2024-01-01T00:00:00Z",
  "lastLogin": "2024-03-18T12:00:00Z"
}
```

### 4. Зміна пароля

```http
POST /api/auth/change-password
Authorization: Bearer {your-token}
Content-Type: application/json

{
  "currentPassword": "oldpassword",
  "newPassword": "newpassword123"
}
```

### 5. Список користувачів (тільки Admin)

```http
GET /api/auth/users
Authorization: Bearer {your-token}
```

### 6. Деактивація/активація користувача (тільки Admin)

```http
PATCH /api/auth/users/{userId}/toggle-active
Authorization: Bearer {your-token}
```

## 💻 Використання у фронтенді

### Приклад TypeScript клієнта з автентифікацією:

```typescript
// authService.ts
class AuthService {
  private token: string | null = null;

  async login(username: string, password: string) {
    const response = await fetch('https://localhost:5001/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });

    if (!response.ok) {
      throw new Error('Login failed');
    }

    const data = await response.json();
    this.token = data.token;
    
    // Зберігаємо токен
    localStorage.setItem('authToken', data.token);
    localStorage.setItem('username', data.username);
    localStorage.setItem('role', data.role);

    return data;
  }

  logout() {
    this.token = null;
    localStorage.removeItem('authToken');
    localStorage.removeItem('username');
    localStorage.removeItem('role');
  }

  getToken(): string | null {
    if (!this.token) {
      this.token = localStorage.getItem('authToken');
    }
    return this.token;
  }

  isAuthenticated(): boolean {
    return !!this.getToken();
  }

  isAdmin(): boolean {
    return localStorage.getItem('role') === 'admin';
  }
}

export const authService = new AuthService();
```

### Оновлений API клієнт з токеном:

```typescript
// apiClient.ts
async function fetchAPI<T>(
  endpoint: string,
  options?: RequestInit
): Promise<T> {
  const token = authService.getToken();
  
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
      ...options?.headers,
    },
    ...options,
  });

  if (response.status === 401) {
    // Токен недійсний або закінчився
    authService.logout();
    window.location.href = '/login';
    throw new Error('Unauthorized');
  }

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`API Error: ${response.status} - ${error}`);
  }

  if (response.status === 204) {
    return null as T;
  }

  return response.json();
}
```

### SignalR з автентифікацією:

```typescript
// signalRService.ts
async connect(hubUrl: string = "https://localhost:5001/hubs/datasync") {
  const token = authService.getToken();
  
  this.connection = new signalR.HubConnectionBuilder()
    .withUrl(hubUrl, {
      accessTokenFactory: () => token || ""
    })
    .withAutomaticReconnect()
    .build();

  await this.connection.start();
}
```

### React компонент логіну:

```typescript
// LoginPage.tsx
import { useState } from 'react';
import { authService } from './authService';

function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    try {
      await authService.login(username, password);
      window.location.href = '/admin'; // Редирект на адмінку
    } catch (err) {
      setError('Невірний логін або пароль');
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <h1>Вхід до адмін-панелі</h1>
      
      {error && <div className="error">{error}</div>}
      
      <input
        type="text"
        placeholder="Логін"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        required
      />
      
      <input
        type="password"
        placeholder="Пароль"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
      />
      
      <button type="submit">Увійти</button>
    </form>
  );
}
```

### Protected Route (React Router):

```typescript
// ProtectedRoute.tsx
import { Navigate } from 'react-router-dom';
import { authService } from './authService';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  if (!authService.isAuthenticated()) {
    return <Navigate to="/login" />;
  }

  return <>{children}</>;
}

// AdminRoute.tsx
function AdminRoute({ children }: { children: React.ReactNode }) {
  if (!authService.isAuthenticated()) {
    return <Navigate to="/login" />;
  }

  if (!authService.isAdmin()) {
    return <Navigate to="/unauthorized" />;
  }

  return <>{children}</>;
}

// App.tsx
<Routes>
  <Route path="/login" element={<LoginPage />} />
  
  <Route path="/admin" element={
    <ProtectedRoute>
      <AdminDashboard />
    </ProtectedRoute>
  } />
  
  <Route path="/admin/products/create" element={
    <AdminRoute>
      <CreateProduct />
    </AdminRoute>
  } />
</Routes>
```

## 🔧 Налаштування

### 1. Зміна секретного ключа (ОБОВ'ЯЗКОВО!)

У файлі `appsettings.json` змініть `SecretKey`:

```json
{
  "Jwt": {
    "SecretKey": "ВАШ-УНІКАЛЬНИЙ-СЕКРЕТНИЙ-КЛЮЧ-МІНІМУМ-32-СИМВОЛИ",
    "Issuer": "MonumentAPI",
    "Audience": "MonumentClient",
    "ExpirationMinutes": 1440
  }
}
```

**Генерація безпечного ключа:**
```bash
# PowerShell
-join ((65..90) + (97..122) + (48..57) | Get-Random -Count 64 | % {[char]$_})

# Linux/Mac
openssl rand -base64 48
```

### 2. Production налаштування

У `appsettings.Production.json`:

```json
{
  "Jwt": {
    "SecretKey": "${JWT_SECRET_KEY}",
    "ExpirationMinutes": 480
  }
}
```

Встановіть змінну середовища:
```bash
export JWT_SECRET_KEY="your-production-secret-key"
```

## 👤 Створення першого адміністратора

### Варіант 1: Через DatabaseSeeder (автоматично при першому запуску)

Код вже додано до `DatabaseSeeder.cs` - перший адмін створюється автоматично.

### Варіант 2: Через MongoDB Console

```javascript
use MonumentDB

db.Users.insertOne({
  "_id": UUID(),
  "username": "admin",
  "passwordHash": "$2a$11$...", // Захешований пароль
  "role": "Admin",
  "createdAt": new Date(),
  "isActive": true
})
```

### Варіант 3: Через API (після створення першого користувача вручну)

```bash
curl -X POST https://localhost:5001/api/auth/register \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -d '{
    "username": "newadmin",
    "password": "securepass123",
    "role": "Admin"
  }'
```

## 🛡️ Security Best Practices

1. **Ніколи не зберігайте пароль у коді** - використовуйте environment variables
2. **Використовуйте HTTPS** у production
3. **Регулярно змінюйте паролі**
4. **Встановіть складність пароля** (мінімум 8 символів, цифри, літери)
5. **Логуйте спроби входу** (вже реалізовано)
6. **Обмежте кількість спроб входу** (rate limiting)
7. **Використовуйте короткий термін дії токенів** у production

## 🔍 Troubleshooting

### Помилка 401 Unauthorized

- Перевірте чи токен додано до заголовка `Authorization: Bearer {token}`
- Перевірте чи токен не закінчився (ExpirationMinutes)
- Перевірте чи SecretKey співпадає між генерацією та валідацією

### SignalR не працює з автентифікацією

Переконайтесь що токен передається через query string:
```typescript
.withUrl(hubUrl, {
  accessTokenFactory: () => token || ""
})
```

### CORS помилки з Authorization header

Перевірте що CORS налаштовано правильно:
```csharp
.AllowAnyHeader()  // Дозволяє Authorization header
.AllowCredentials()
```

## 📚 Додаткові ресурси

- JWT.io - https://jwt.io
- BCrypt - https://github.com/BcryptNet/bcrypt.net
- Microsoft Identity - https://learn.microsoft.com/en-us/aspnet/core/security/
