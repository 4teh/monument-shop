using Microsoft.Extensions.DependencyInjection;
using MongoDB.Driver;
using Monument.Api.Contracts;
using Monument.Api.Data;
using Monument.Api.Models;
using Monument.Api.Services;
using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;

namespace Monument.Api.Tests;

public class CatalogTests(ApiFixture api)
{
    private static CancellationToken Cancellation => TestContext.Current.CancellationToken;

    private static readonly byte[] Png = [0x89, .. "PNG\r\n"u8, 0x1A, .. "\n"u8];

    [Fact]
    public async Task Deleting_a_category_moves_its_products_to_the_system_category()
    {
        var category = await api.CreateCategoryAsync();
        var product = await api.CreateProductAsync(categoryId: category.Id);

        var response = await api.Admin.DeleteAsync($"/api/categories/{category.Id}", Cancellation);

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        var moved = await api.Visitor.GetFromJsonAsync<ProductResponse>($"/api/products/{product.Id}", Cancellation);
        Assert.Equal((await GetSystemCategoryAsync()).Id, moved!.CategoryId);
    }

    [Fact]
    public async Task System_category_cannot_be_deleted_or_created_by_a_client()
    {
        var system = await GetSystemCategoryAsync();
        var delete = await api.Admin.DeleteAsync($"/api/categories/{system.Id}", Cancellation);
        var create = await api.Admin.PostAsJsonAsync("/api/categories", new { name = "Моя", isSystem = true }, Cancellation);

        Assert.Equal(HttpStatusCode.BadRequest, delete.StatusCode);
        Assert.False((await create.Content.ReadFromJsonAsync<CategoryResponse>(Cancellation))!.IsSystem);
    }

    [Fact]
    public async Task Catalog_is_sorted_and_split_into_pages()
    {
        var category = await api.CreateCategoryAsync();
        foreach (var price in new[] { 1500, 200, 1500, 90000 })
            await api.CreateProductAsync(price, category.Id);

        var pages = new[]
        {
            await GetProductsAsync($"categoryId={category.Id}&sort=priceAsc&pageSize=2"),
            await GetProductsAsync($"categoryId={category.Id}&sort=priceAsc&pageSize=2&page=2")
        };
        var newest = await GetProductsAsync($"categoryId={category.Id}");
        var products = pages.SelectMany(p => p.Items).ToList();

        Assert.Equal([200, 1500, 1500, 90000], products.Select(p => p.Price));
        Assert.Equal(4, products.DistinctBy(p => p.Id).Count());
        Assert.Equal((4, 2), (pages[0].TotalItems, pages[0].TotalPages));
        Assert.Equal(90000, newest.Items[0].Price);
    }

    [Fact]
    public async Task Catalog_is_searched_by_name_and_hides_hidden_categories()
    {
        var category = await api.CreateCategoryAsync();
        var vase = await CreateNamedProductAsync("Ваза «Їжак»", category.Id);
        await CreateNamedProductAsync("Арка", category.Id);
        var filter = $"categoryId={category.Id}&visibleOnly=true";

        Assert.Equal([vase.Id], (await GetProductsAsync($"{filter}&search=%20їЖ")).Items.Select(p => p.Id));
        Assert.Equal(["Арка", "Ваза «Їжак»"], (await GetProductsAsync($"{filter}&sort=name")).Items.Select(p => p.Name));

        await api.Admin.PutAsJsonAsync($"/api/categories/{category.Id}", new { name = "Стели", isVisible = false }, Cancellation);
        Assert.Empty((await GetProductsAsync(filter)).Items);
        Assert.Equal([vase.Id], (await GetProductsAsync($"ids={vase.Id}&ids={Guid.NewGuid()}")).Items.Select(p => p.Id));
    }

    [Fact]
    public async Task Catalog_is_filtered_by_material_and_price()
    {
        var category = await api.CreateCategoryAsync();
        var created = await api.Admin.PostAsJsonAsync("/api/materials", new MaterialRequest { Name = "Габро" }, Cancellation);
        var material = (await created.Content.ReadFromJsonAsync<MaterialResponse>(ApiFixture.Json, Cancellation))!;
        foreach (var price in new[] { 100, 200, 300 })
            await api.CreateProductAsync(price, category.Id);
        await api.Admin.PostAsJsonAsync("/api/products", new ProductRequest { Name = "З габро", Price = 200, CategoryId = category.Id, MaterialIds = [material.Id] }, Cancellation);

        async Task<IEnumerable<decimal>> PricesAsync(string filter) =>
            (await GetProductsAsync($"categoryId={category.Id}&sort=priceAsc&{filter}")).Items.Select(p => p.Price);

        Assert.Equal([200], await PricesAsync($"materialId={material.Id}"));
        Assert.Equal([200, 200, 300], await PricesAsync("minPrice=200"));
        Assert.Equal([100, 200, 200], await PricesAsync("maxPrice=200"));
        Assert.Empty(await PricesAsync($"materialId={material.Id}&minPrice=201"));
        Assert.Equal(HttpStatusCode.BadRequest, (await api.Visitor.GetAsync("/api/products?minPrice=-1", Cancellation)).StatusCode);
    }

    [Fact]
    public async Task Updating_a_product_keeps_its_place_in_the_catalog()
    {
        var category = await api.CreateCategoryAsync();
        var first = await api.CreateProductAsync(categoryId: category.Id);
        var second = await api.CreateProductAsync(categoryId: category.Id);

        await api.Admin.PutAsJsonAsync($"/api/products/{first.Id}", new { name = "Нова назва", price = 5, categoryId = category.Id }, Cancellation);
        var products = (await GetProductsAsync($"categoryId={category.Id}")).Items;

        Assert.Equal([second.Id, first.Id], products.Select(p => p.Id));
        Assert.Equal("Нова назва", products[1].Name);
    }

    [Theory]
    [InlineData("page=0")]
    [InlineData("pageSize=101")]
    [InlineData("sort=unknown")]
    public async Task Catalog_rejects_invalid_paging(string query)
    {
        var response = await api.Visitor.GetAsync($"/api/products?{query}", Cancellation);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task Categories_count_their_products()
    {
        var category = await api.CreateCategoryAsync();
        await api.CreateProductAsync(categoryId: category.Id);
        await api.CreateProductAsync(categoryId: category.Id);

        var categories = await api.Visitor.GetFromJsonAsync<List<CategoryResponse>>("/api/categories", Cancellation);

        Assert.Equal(2, categories!.Single(c => c.Id == category.Id).ProductCount);
    }

    [Fact]
    public async Task Product_requires_an_existing_category_and_a_non_negative_price()
    {
        var category = await api.CreateCategoryAsync();
        var unknownCategory = new ProductRequest { Name = "Стела", CategoryId = Guid.NewGuid(), Price = 1 };
        var negativePrice = new ProductRequest { Name = "Стела", CategoryId = category.Id, Price = -1 };
        var noPrice = new ProductRequest { Name = "Стела", CategoryId = category.Id };

        foreach (var request in new[] { unknownCategory, negativePrice, noPrice })
        {
            var response = await api.Admin.PostAsJsonAsync("/api/products", request, Cancellation);
            Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        }
    }

    [Fact]
    public async Task Order_guide_is_saved_without_touching_other_settings()
    {
        var before = await api.Visitor.GetFromJsonAsync<SettingsResponse>("/api/settings", Cancellation);
        var request = new OrderGuideRequest
        {
            OrderSteps = [new() { Title = "Крок", Description = "Опис" }],
            Questions = [new() { Question = "Питання?", Answer = "Відповідь" }]
        };

        var response = await api.Admin.PatchAsJsonAsync("/api/settings/order-guide", request, Cancellation);
        response.EnsureSuccessStatusCode();
        var after = await api.Visitor.GetFromJsonAsync<SettingsResponse>("/api/settings", Cancellation);

        Assert.NotEmpty(before!.Questions);
        Assert.Equal("Крок", after!.OrderSteps.Single().Title);
        Assert.Equal("Відповідь", after.Questions.Single().Answer);
        Assert.Equal((before.Phone, before.DeliveryNote), (after.Phone, after.DeliveryNote));
    }

    [Fact]
    public async Task Images_are_deleted_together_with_their_product()
    {
        var url = await UploadImageAsync();
        var product = await api.CreateProductAsync(images: [url]);
        Assert.Equal(HttpStatusCode.OK, (await api.Visitor.GetAsync(url, Cancellation)).StatusCode);

        await api.Admin.DeleteAsync($"/api/products/{product.Id}", Cancellation);

        Assert.Equal(HttpStatusCode.NotFound, (await api.Visitor.GetAsync(url, Cancellation)).StatusCode);
    }

    [Fact]
    public async Task Image_is_kept_while_another_product_uses_it()
    {
        var url = await UploadImageAsync();
        var first = await api.CreateProductAsync(images: [url]);
        var second = await api.CreateProductAsync(images: [url]);

        await api.Admin.DeleteAsync($"/api/products/{first.Id}", Cancellation);
        Assert.Equal(HttpStatusCode.OK, (await api.Visitor.GetAsync(url, Cancellation)).StatusCode);

        await api.Admin.DeleteAsync($"/api/products/{second.Id}", Cancellation);
        Assert.Equal(HttpStatusCode.NotFound, (await api.Visitor.GetAsync(url, Cancellation)).StatusCode);
    }

    [Fact]
    public async Task Only_old_images_that_nothing_uses_are_abandoned()
    {
        var (abandoned, used, recent) = (await UploadImageAsync(), await UploadImageAsync(), await UploadImageAsync());
        await api.CreateProductAsync(images: [$"https://example.com{used}"]);
        await using var scope = api.Services.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<MongoContext>();
        foreach (var url in new[] { abandoned, used })
        {
            var id = Guid.Parse(url.Split('/')[^1]);
            await db.Images.UpdateOneAsync(i => i.Id == id, Builders<ImageDocument>.Update.Set(i => i.CreatedAt, DateTime.UtcNow.AddDays(-2)), cancellationToken: Cancellation);
        }

        var count = await scope.ServiceProvider.GetRequiredService<ImageService>().DeleteAbandonedAsync(DateTime.UtcNow.AddDays(-1), Cancellation);

        Assert.Equal(1, count);
        Assert.Equal(HttpStatusCode.NotFound, (await api.Visitor.GetAsync(abandoned, Cancellation)).StatusCode);
        Assert.Equal(HttpStatusCode.OK, (await api.Visitor.GetAsync(used, Cancellation)).StatusCode);
        Assert.Equal(HttpStatusCode.OK, (await api.Visitor.GetAsync(recent, Cancellation)).StatusCode);
    }

    [Fact]
    public async Task Upload_checks_the_content_and_not_the_declared_type()
    {
        var response = await UploadAsync("<script>alert(1)</script>"u8.ToArray());
        var result = await response.Content.ReadFromJsonAsync<ImageUploadResult>(Cancellation);

        Assert.Empty(result!.Images);
        Assert.Single(result.Errors);
    }

    private async Task<PagedResponse<ProductResponse>> GetProductsAsync(string query) =>
        (await api.Visitor.GetFromJsonAsync<PagedResponse<ProductResponse>>($"/api/products?{query}", Cancellation))!;

    private async Task<ProductResponse> CreateNamedProductAsync(string name, Guid categoryId)
    {
        var response = await api.Admin.PostAsJsonAsync("/api/products", new { name, categoryId, price = 1 }, Cancellation);
        return (await response.Content.ReadFromJsonAsync<ProductResponse>(Cancellation))!;
    }

    private async Task<CategoryResponse> GetSystemCategoryAsync()
    {
        var categories = await api.Visitor.GetFromJsonAsync<List<CategoryResponse>>("/api/categories", Cancellation);
        return categories!.Single(c => c.IsSystem);
    }

    private async Task<string> UploadImageAsync()
    {
        var response = await UploadAsync(Png);
        return (await response.Content.ReadFromJsonAsync<ImageUploadResult>(Cancellation))!.Images.Single().Url;
    }

    private Task<HttpResponseMessage> UploadAsync(byte[] content)
    {
        var file = new ByteArrayContent(content);
        file.Headers.ContentType = new MediaTypeHeaderValue("image/png");
        return api.Admin.PostAsync("/api/images?category=products", new MultipartFormDataContent { { file, "files", "file" } }, Cancellation);
    }
}
