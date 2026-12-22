# Застосування авторизації до всіх контролерів

## Швидкий чеклист для кожного контролера:

### 1. Додати using директиву:
```csharp
using Microsoft.AspNetCore.Authorization;
```

### 2. Визначити які методи захищати:

**Публічні (БЕЗ [Authorize]):**
- `GET` методи для перегляду (каталог для клієнтів)

**Захищені (з [Authorize]):**
- `POST` - створення
- `PUT` / `PATCH` - редагування  
- `DELETE` - видалення

### 3. Додати атрибути:

```csharp
[Authorize(Roles = "Admin")]  // Тільки адміністратори
[HttpPost]
public async Task<ActionResult<Product>> Create(...)

[Authorize]  // Будь-який авторизований користувач
[HttpGet("orders")]
public async Task<ActionResult<List<Order>>> GetOrders(...)
```

## Приклад для ProductsController:

```csharp
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
// ... інші usings

namespace Monument.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ProductsController : ControllerBase
{
    // GET методи - публічні (для каталогу)
    [HttpGet]
    public async Task<ActionResult<List<Product>>> GetAll(...) { }

    [HttpGet("{id}")]
    public async Task<ActionResult<Product>> GetById(...) { }

    [HttpGet("search")]
    public async Task<ActionResult<List<Product>>> Search(...) { }

    // POST/PUT/DELETE - тільки для адміністраторів
    [Authorize(Roles = "Admin")]
    [HttpPost]
    public async Task<ActionResult<Product>> Create(...) { }

    [Authorize(Roles = "Admin")]
    [HttpPut("{id}")]
    public async Task<ActionResult<Product>> Update(...) { }

    [Authorize(Roles = "Admin")]
    [HttpDelete("{id}")]
    public async Task<ActionResult> Delete(...) { }
}
```

## Список контролерів для оновлення:

- [x] **CategoriesController** - вже оновлено
- [x] **MaterialsController** - додати [Authorize(Roles = "Admin")] до POST/PUT/DELETE
- [x] **ProductsController** - додати [Authorize(Roles = "Admin")] до POST/PUT/DELETE
- [x] **OrdersController** - додати [Authorize] до GET, [Authorize(Roles = "Admin")] до PUT/PATCH/DELETE
- [x] **SettingsController** - додати [Authorize(Roles = "Admin")] до всіх методів крім GET

### Особливий випадок - OrdersController:

```csharp
// Публічний ендпоінт для клієнтів
[HttpPost]  
public async Task<ActionResult<Order>> Create(...) { }

// Захищені ендпоінти для адміністраторів
[Authorize]
[HttpGet]
public async Task<ActionResult<List<Order>>> GetAll(...) { }

[Authorize]
[HttpGet("statistics")]
public async Task<ActionResult<OrderStatistics>> GetStatistics(...) { }

[Authorize(Roles = "Admin")]
[HttpPut("{id}")]
public async Task<ActionResult<Order>> Update(...) { }

[Authorize(Roles = "Admin")]
[HttpPatch("{id}/status")]
public async Task<ActionResult<Order>> UpdateStatus(...) { }

[Authorize(Roles = "Admin")]
[HttpDelete("{id}")]
public async Task<ActionResult> Delete(...) { }
```

## Автоматизація (опціонально)

Якщо хочете захистити ВСІ методи за замовчуванням:

```csharp
[Authorize]  // Застосовується до всього контролера
[ApiController]
[Route("api/[controller]")]
public class ProductsController : ControllerBase
{
    // Виключення для публічних методів
    [AllowAnonymous]
    [HttpGet]
    public async Task<ActionResult<List<Product>>> GetAll(...) { }

    // Решта методів автоматично захищені
    [HttpPost]
    public async Task<ActionResult<Product>> Create(...) { }
}
```

## Тестування авторизації

```bash
# Без токену - має бути 401
curl -X POST https://localhost:5001/api/products \
  -H "Content-Type: application/json" \
  -d '{...}'

# З токеном - має працювати
curl -X POST https://localhost:5001/api/products \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{...}'

# З токеном Manager (не Admin) - має бути 403
curl -X DELETE https://localhost:5001/api/products/some-id \
  -H "Authorization: Bearer MANAGER_TOKEN"
```
