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
    public class MaterialsController : ControllerBase
    {
        private readonly MongoDbService _mongoDb;
        private readonly IHubContext<DataSyncHub> _hubContext;

        public MaterialsController(MongoDbService mongoDb, IHubContext<DataSyncHub> hubContext)
        {
            _mongoDb = mongoDb;
            _hubContext = hubContext;
        }

        [HttpGet]
        public async Task<ActionResult<List<Material>>> GetAll()
        {
            var materials = await _mongoDb.Materials
                .Find(FilterDefinition<Material>.Empty)
                .ToListAsync();
            return Ok(materials);
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<Material>> GetById(Guid id)
        {
            var material = await _mongoDb.Materials
                .Find(m => m.Id == id)
                .FirstOrDefaultAsync();

            if (material == null)
                return NotFound();

            return Ok(material);
        }

        [Authorize(Roles = "Admin")]
        [HttpPost]
        public async Task<ActionResult<Material>> Create([FromBody] Material material)
        {
            if (material.Id == Guid.Empty)
                material.Id = Guid.NewGuid();

            await _mongoDb.Materials.InsertOneAsync(material);

            // Сповіщення через SignalR
            await _hubContext.Clients.All.SendAsync("MaterialChanged", material.Id.ToString(), "created");

            return CreatedAtAction(nameof(GetById), new { id = material.Id }, material);
        }

        [Authorize(Roles = "Admin")]
        [HttpPut("{id}")]
        public async Task<ActionResult<Material>> Update(Guid id, [FromBody] Material material)
        {
            var filter = Builders<Material>.Filter.Eq(m => m.Id, id);
            material.Id = id;

            var result = await _mongoDb.Materials.ReplaceOneAsync(filter, material);

            if (result.MatchedCount == 0)
                return NotFound();

            // Сповіщення через SignalR
            await _hubContext.Clients.All.SendAsync("MaterialChanged", id.ToString(), "updated");

            return Ok(material);
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult> Delete(Guid id)
        {
            var result = await _mongoDb.Materials.DeleteOneAsync(m => m.Id == id);

            if (result.DeletedCount == 0)
                return NotFound();

            // Сповіщення через SignalR
            await _hubContext.Clients.All.SendAsync("MaterialChanged", id.ToString(), "deleted");

            return NoContent();
        }
    }
}
