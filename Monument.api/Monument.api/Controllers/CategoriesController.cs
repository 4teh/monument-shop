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
    public class CategoriesController : ControllerBase
    {
        private readonly MongoDbService _mongoDb;
        private readonly IHubContext<DataSyncHub> _hubContext;

        public CategoriesController(MongoDbService mongoDb, IHubContext<DataSyncHub> hubContext)
        {
            _mongoDb = mongoDb;
            _hubContext = hubContext;
        }

        [HttpGet]
        public async Task<ActionResult<List<Category>>> GetAll()
        {
            var categories = await _mongoDb.Categories
                .Find(FilterDefinition<Category>.Empty)
                .ToListAsync();
            return Ok(categories);
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<Category>> GetById(Guid id)
        {
            var category = await _mongoDb.Categories
                .Find(c => c.Id == id)
                .FirstOrDefaultAsync();

            if (category == null)
                return NotFound();

            return Ok(category);
        }

        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<Category>> Create([FromBody] Category category)
        {
            if (category.Id == Guid.Empty)
                category.Id = Guid.NewGuid();

            await _mongoDb.Categories.InsertOneAsync(category);

            // Сповіщення через SignalR
            await _hubContext.Clients.All.SendAsync("CategoryChanged", category.Id.ToString(), "created");

            return CreatedAtAction(nameof(GetById), new { id = category.Id }, category);
        }

        [HttpPut("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<Category>> Update(Guid id, [FromBody] Category category)
        {
            var filter = Builders<Category>.Filter.Eq(c => c.Id, id);
            category.Id = id;

            var result = await _mongoDb.Categories.ReplaceOneAsync(filter, category);

            if (result.MatchedCount == 0)
                return NotFound();

            // Сповіщення через SignalR
            await _hubContext.Clients.All.SendAsync("CategoryChanged", id.ToString(), "updated");

            return Ok(category);
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult> Delete(Guid id)
        {
            // Перевірка чи категорія не є системною
            var category = await _mongoDb.Categories
                .Find(c => c.Id == id)
                .FirstOrDefaultAsync();

            if (category == null)
                return NotFound();

            if (category.IsSystem == true)
                return BadRequest("Cannot delete system category");

            // Товари цієї категорії переходять у системну "Не обрано"
            var fallback = await _mongoDb.Categories
                .Find(c => c.IsSystem == true)
                .FirstOrDefaultAsync();

            var hasProducts = await _mongoDb.Products
                .Find(p => p.CategoryId == id)
                .AnyAsync();

            if (hasProducts)
            {
                if (fallback == null)
                    return BadRequest("Category has products and no system category exists to move them to");

                await _mongoDb.Products.UpdateManyAsync(
                    p => p.CategoryId == id,
                    Builders<Product>.Update.Set(p => p.CategoryId, fallback.Id));
            }

            var result = await _mongoDb.Categories.DeleteOneAsync(c => c.Id == id);

            if (result.DeletedCount == 0)
                return NotFound();

            // Сповіщення через SignalR
            await _hubContext.Clients.All.SendAsync("CategoryChanged", id.ToString(), "deleted");
            if (hasProducts)
                await _hubContext.Clients.All.SendAsync("ProductChanged", string.Empty, "updated");

            return NoContent();
        }
    }
}
