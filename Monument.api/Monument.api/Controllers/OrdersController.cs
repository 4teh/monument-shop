using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.SignalR;
using MongoDB.Driver;
using Monument.api.Hubs;
using Monument.api.Models;
using Monument.api.Services;
using System.ComponentModel.DataAnnotations;
using System.Security.Cryptography;

namespace Monument.api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class OrdersController : ControllerBase
    {
        private readonly MongoDbService _mongoDb;
        private readonly IHubContext<DataSyncHub> _hubContext;

        public OrdersController(MongoDbService mongoDb, IHubContext<DataSyncHub> hubContext)
        {
            _mongoDb = mongoDb;
            _hubContext = hubContext;
        }

        [Authorize]
        [HttpGet]
        public async Task<ActionResult<List<Order>>> GetAll(
            [FromQuery] OrderStatus? status = null,
            [FromQuery] DateTime? startDate = null,
            [FromQuery] DateTime? endDate = null)
        {
            var filterBuilder = Builders<Order>.Filter;
            var filters = new List<FilterDefinition<Order>>();

            if (status.HasValue)
                filters.Add(filterBuilder.Eq(o => o.Status, status.Value));

            if (startDate.HasValue)
                filters.Add(filterBuilder.Gte(o => o.Date, startDate.Value));

            if (endDate.HasValue)
                filters.Add(filterBuilder.Lte(o => o.Date, endDate.Value));

            var filter = filters.Any()
                ? filterBuilder.And(filters)
                : filterBuilder.Empty;

            var orders = await _mongoDb.Orders
                .Find(filter)
                .SortByDescending(o => o.Date)
                .ToListAsync();

            return Ok(orders);
        }

        [Authorize]
        [HttpGet("{id}")]
        public async Task<ActionResult<Order>> GetById(Guid id)
        {
            var order = await _mongoDb.Orders
                .Find(o => o.Id == id)
                .FirstOrDefaultAsync();

            if (order == null)
                return NotFound();

            return Ok(order);
        }

        [HttpPost]
        public async Task<ActionResult<Order>> Create([FromBody] CreateOrderRequest request)
        {
            var needsAddress = request.DeliveryType is DeliveryType.Delivery or DeliveryType.DeliveryWithInstallation;
            if (needsAddress && string.IsNullOrWhiteSpace(request.DeliveryAddress))
                return BadRequest(new { message = "Вкажіть адресу доставки" });

            // Однакові товари зводимо в один рядок
            var quantities = request.Items
                .GroupBy(i => i.ProductId)
                .ToDictionary(g => g.Key, g => g.Sum(i => i.Quantity));

            var products = await _mongoDb.Products
                .Find(Builders<Product>.Filter.In(p => p.Id, quantities.Keys))
                .ToListAsync();

            if (products.Count != quantities.Count)
                return BadRequest(new { message = "Деяких товарів уже немає в каталозі. Оновіть кошик" });

            // Назви, ціни, дату і статус визначає сервер, а не клієнт
            var items = products.Select(p => new OrderItem
            {
                ProductId = p.Id,
                ProductName = p.Name,
                Price = p.Price,
                Quantity = quantities[p.Id]
            }).ToList();

            var order = new Order
            {
                Number = GenerateNumber(),
                Items = items,
                ProductId = items[0].ProductId,
                ProductName = items.Count == 1 ? items[0].ProductName : $"{items[0].ProductName} та ще {items.Count - 1}",
                Quantity = items.Sum(i => i.Quantity),
                TotalPrice = items.Sum(i => i.Price * i.Quantity),
                CustomerName = request.CustomerName.Trim(),
                CustomerPhone = request.CustomerPhone.Trim(),
                CustomerEmail = request.CustomerEmail?.Trim(),
                DeliveryType = request.DeliveryType,
                DeliveryAddress = needsAddress ? request.DeliveryAddress!.Trim() : null,
                PaymentMethod = request.PaymentMethod,
                CustomerComment = request.Comment?.Trim(),
                Date = DateTime.UtcNow,
                Status = OrderStatus.Pending
            };

            await _mongoDb.Orders.InsertOneAsync(order);

            // Сповіщення через SignalR
            await _hubContext.Clients.All.SendAsync("OrderChanged", order.Id.ToString(), "created");

            return CreatedAtAction(nameof(GetById), new { id = order.Id }, order);
        }

        /// <summary>
        /// Статус замовлення для клієнта: потрібні і номер, і телефон, вказаний у замовленні.
        /// </summary>
        [HttpGet("track")]
        public async Task<ActionResult<OrderTracking>> Track([FromQuery] string number, [FromQuery] string phone)
        {
            var normalized = number.Trim().ToUpperInvariant();
            var order = await _mongoDb.Orders
                .Find(o => o.Number == normalized)
                .FirstOrDefaultAsync();

            var phoneKey = PhoneKey(phone);
            if (order == null || phoneKey.Length < 9 || PhoneKey(order.CustomerPhone) != phoneKey)
                return NotFound(new { message = "Замовлення не знайдено. Перевірте номер і телефон" });

            return Ok(new OrderTracking
            {
                Number = order.Number,
                Date = order.Date,
                Status = order.Status,
                TotalPrice = order.TotalPrice,
                Items = order.Items
            });
        }

        // Останні 9 цифр: +380 50 111 22 33 і 0501112233 є одним номером
        private static string PhoneKey(string phone)
        {
            var digits = new string(phone.Where(char.IsAsciiDigit).ToArray());
            return digits.Length > 9 ? digits[^9..] : digits;
        }

        // Без схожих символів (0/O, 1/I), щоб номер було легко продиктувати
        private static string GenerateNumber() =>
            "GS-" + RandomNumberGenerator.GetString("23456789ABCDEFGHJKLMNPQRSTUVWXYZ", 7);

        [Authorize(Roles = "Admin")]
        [HttpPut("{id}")]
        public async Task<ActionResult<Order>> Update(Guid id, [FromBody] Order order)
        {
            var existingOrder = await _mongoDb.Orders
                .Find(o => o.Id == id)
                .FirstOrDefaultAsync();

            if (existingOrder == null)
                return NotFound();

            var filter = Builders<Order>.Filter.Eq(o => o.Id, id);
            order.Id = id;
            order.Date = existingOrder.Date; // Зберігаємо оригінальну дату створення

            var result = await _mongoDb.Orders.ReplaceOneAsync(filter, order);

            if (result.MatchedCount == 0)
                return NotFound();

            // Сповіщення через SignalR
            await _hubContext.Clients.All.SendAsync("OrderChanged", id.ToString(), "updated");

            return Ok(order);
        }

        [Authorize(Roles = "Admin")]
        [HttpPatch("{id}/status")]
        public async Task<ActionResult<Order>> UpdateStatus(Guid id, [FromBody] UpdateStatusRequest request)
        {
            var order = await _mongoDb.Orders
                .Find(o => o.Id == id)
                .FirstOrDefaultAsync();

            if (order == null)
                return NotFound();

            var update = Builders<Order>.Update
                .Set(o => o.Status, request.Status);

            if (request.Status == OrderStatus.Completed && order.CompletionDate == null)
            {
                update = update.Set(o => o.CompletionDate, DateTime.UtcNow);
            }

            await _mongoDb.Orders.UpdateOneAsync(o => o.Id == id, update);

            order.Status = request.Status;
            if (request.Status == OrderStatus.Completed)
                order.CompletionDate ??= DateTime.UtcNow;

            // Сповіщення через SignalR
            await _hubContext.Clients.All.SendAsync("OrderChanged", id.ToString(), "updated");

            return Ok(order);
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult> Delete(Guid id)
        {
            var result = await _mongoDb.Orders.DeleteOneAsync(o => o.Id == id);

            if (result.DeletedCount == 0)
                return NotFound();

            // Сповіщення через SignalR
            await _hubContext.Clients.All.SendAsync("OrderChanged", id.ToString(), "deleted");

            return NoContent();
        }

        [Authorize]
        [HttpGet("statistics")]
        public async Task<ActionResult<OrderStatistics>> GetStatistics(
            [FromQuery] DateTime? startDate = null,
            [FromQuery] DateTime? endDate = null)
        {
            var filterBuilder = Builders<Order>.Filter;
            var filters = new List<FilterDefinition<Order>>();

            if (startDate.HasValue)
                filters.Add(filterBuilder.Gte(o => o.Date, startDate.Value));

            if (endDate.HasValue)
                filters.Add(filterBuilder.Lte(o => o.Date, endDate.Value));

            var filter = filters.Any()
                ? filterBuilder.And(filters)
                : filterBuilder.Empty;

            var orders = await _mongoDb.Orders.Find(filter).ToListAsync();

            var statistics = new OrderStatistics
            {
                TotalOrders = orders.Count,
                PendingOrders = orders.Count(o => o.Status == OrderStatus.Pending),
                InProgressOrders = orders.Count(o => o.Status == OrderStatus.InProgress),
                CompletedOrders = orders.Count(o => o.Status == OrderStatus.Completed),
                CancelledOrders = orders.Count(o => o.Status == OrderStatus.Cancelled),
                TotalRevenue = orders.Where(o => o.Status == OrderStatus.Completed).Sum(o => o.TotalPrice),
                AverageOrderValue = orders.Any() ? orders.Average(o => o.TotalPrice) : 0
            };

            return Ok(statistics);
        }
    }

    public class CreateOrderRequest
    {
        [Required, MinLength(1), MaxLength(50)]
        public List<CreateOrderItem> Items { get; set; } = new();

        [Required, StringLength(100)]
        public string CustomerName { get; set; } = string.Empty;

        [Required, RegularExpression(@"^\+?[\d\s()\-]{9,20}$")]
        public string CustomerPhone { get; set; } = string.Empty;

        [EmailAddress, StringLength(200)]
        public string? CustomerEmail { get; set; }

        public DeliveryType? DeliveryType { get; set; }

        [StringLength(300)]
        public string? DeliveryAddress { get; set; }

        public PaymentMethod? PaymentMethod { get; set; }

        [StringLength(2000)]
        public string? Comment { get; set; }
    }

    public class CreateOrderItem
    {
        public Guid ProductId { get; set; }

        [Range(1, 100)]
        public int Quantity { get; set; }
    }

    public class OrderTracking
    {
        public string Number { get; set; } = string.Empty;
        public DateTime Date { get; set; }
        public OrderStatus Status { get; set; }
        public decimal TotalPrice { get; set; }
        public List<OrderItem> Items { get; set; } = new();
    }

    public class UpdateStatusRequest
    {
        public OrderStatus Status { get; set; }
    }

    public class OrderStatistics
    {
        public int TotalOrders { get; set; }
        public int PendingOrders { get; set; }
        public int InProgressOrders { get; set; }
        public int CompletedOrders { get; set; }
        public int CancelledOrders { get; set; }
        public decimal TotalRevenue { get; set; }
        public decimal AverageOrderValue { get; set; }
    }
}
