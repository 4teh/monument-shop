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
    public class ProductsController : ControllerBase
    {
        private readonly MongoDbService _mongoDb;
        private readonly IHubContext<DataSyncHub> _hubContext;

        public ProductsController(MongoDbService mongoDb, IHubContext<DataSyncHub> hubContext)
        {
            _mongoDb = mongoDb;
            _hubContext = hubContext;
        }

        [HttpGet]
        public async Task<ActionResult<List<Product>>> GetAll([FromQuery] Guid? categoryId = null)
        {
            var filterBuilder = Builders<Product>.Filter;
            var filter = categoryId.HasValue
                ? filterBuilder.Eq(p => p.CategoryId, categoryId.Value)
                : filterBuilder.Empty;

            var products = await _mongoDb.Products
                .Find(filter)
                .ToListAsync();

            return Ok(products);
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<Product>> GetById(Guid id)
        {
            var product = await _mongoDb.Products
                .Find(p => p.Id == id)
                .FirstOrDefaultAsync();

            if (product == null)
                return NotFound();

            return Ok(product);
        }

        [HttpPost]
        public async Task<ActionResult<Product>> Create([FromBody] Product product)
        {
            if (product.Id == Guid.Empty)
                product.Id = Guid.NewGuid();

            // Перевірка існування категорії
            var categoryExists = await _mongoDb.Categories
                .Find(c => c.Id == product.CategoryId)
                .AnyAsync();

            if (!categoryExists)
                return BadRequest("Category not found");

            // Перевірка існування матеріалів
            if (product.MaterialIds.Any())
            {
                var materialsCount = await _mongoDb.Materials
                    .CountDocumentsAsync(m => product.MaterialIds.Contains(m.Id));

                if (materialsCount != product.MaterialIds.Count)
                    return BadRequest("Some materials not found");
            }

            await _mongoDb.Products.InsertOneAsync(product);

            // Сповіщення через SignalR
            await _hubContext.Clients.All.SendAsync("ProductChanged", product.Id.ToString(), "created");

            return CreatedAtAction(nameof(GetById), new { id = product.Id }, product);
        }

        [HttpPut("{id}")]
        public async Task<ActionResult<Product>> Update(Guid id, [FromBody] Product product)
        {
            // Перевірка існування категорії
            var categoryExists = await _mongoDb.Categories
                .Find(c => c.Id == product.CategoryId)
                .AnyAsync();

            if (!categoryExists)
                return BadRequest("Category not found");

            // Перевірка існування матеріалів
            if (product.MaterialIds.Any())
            {
                var materialsCount = await _mongoDb.Materials
                    .CountDocumentsAsync(m => product.MaterialIds.Contains(m.Id));

                if (materialsCount != product.MaterialIds.Count)
                    return BadRequest("Some materials not found");
            }

            var filter = Builders<Product>.Filter.Eq(p => p.Id, id);
            product.Id = id;

            var result = await _mongoDb.Products.ReplaceOneAsync(filter, product);

            if (result.MatchedCount == 0)
                return NotFound();

            // Сповіщення через SignalR
            await _hubContext.Clients.All.SendAsync("ProductChanged", id.ToString(), "updated");

            return Ok(product);
        }

        [HttpDelete("{id}")]
        public async Task<ActionResult> Delete(Guid id)
        {
            var result = await _mongoDb.Products.DeleteOneAsync(p => p.Id == id);

            if (result.DeletedCount == 0)
                return NotFound();

            // Сповіщення через SignalR
            await _hubContext.Clients.All.SendAsync("ProductChanged", id.ToString(), "deleted");

            return NoContent();
        }

        [HttpGet("search")]
        public async Task<ActionResult<List<Product>>> Search([FromQuery] string query)
        {
            if (string.IsNullOrWhiteSpace(query))
                return BadRequest("Search query is required");

            var filter = Builders<Product>.Filter.Or(
                Builders<Product>.Filter.Regex(p => p.Name, new MongoDB.Bson.BsonRegularExpression(query, "i")),
                Builders<Product>.Filter.Regex(p => p.Description, new MongoDB.Bson.BsonRegularExpression(query, "i"))
            );

            var products = await _mongoDb.Products
                .Find(filter)
                .ToListAsync();

            return Ok(products);
        }
    }
}
