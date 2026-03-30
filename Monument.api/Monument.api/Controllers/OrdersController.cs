using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.SignalR;
using MongoDB.Driver;
using Monument.api.Hubs;
using Monument.api.Models;
using Monument.api.Services;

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
        public async Task<ActionResult<Order>> Create([FromBody] Order order)
        {
            if (order.Id == Guid.Empty)
                order.Id = Guid.NewGuid();

            order.Date = DateTime.UtcNow;

            // Явно встановлюємо початковий статус
            order.Status = OrderStatus.Pending;

            // Перевірка існування продукту
            var product = await _mongoDb.Products
                .Find(p => p.Id == order.ProductId)
                .FirstOrDefaultAsync();

            if (product == null)
                return BadRequest("Product not found");

            // Автоматичне заповнення назви продукту та розрахунок ціни
            order.ProductName = product.Name;
            order.TotalPrice = product.Price * order.Quantity;

            await _mongoDb.Orders.InsertOneAsync(order);

            // Сповіщення через SignalR
            await _hubContext.Clients.All.SendAsync("OrderChanged", order.Id.ToString(), "created");

            return CreatedAtAction(nameof(GetById), new { id = order.Id }, order);
        }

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
                order.CompletionDate = DateTime.UtcNow;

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
