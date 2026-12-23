using Monument.Api.Contracts;
using Monument.Api.Models;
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
        var moved = await api.Visitor.GetFromJsonAsync<Product>($"/api/products/{product.Id}", Cancellation);
        Assert.Equal((await GetSystemCategoryAsync()).Id, moved!.CategoryId);
    }

    [Fact]
    public async Task System_category_cannot_be_deleted_or_created_by_a_client()
    {
        var system = await GetSystemCategoryAsync();
        var delete = await api.Admin.DeleteAsync($"/api/categories/{system.Id}", Cancellation);
        var create = await api.Admin.PostAsJsonAsync("/api/categories", new { name = "Моя", isSystem = true }, Cancellation);

        Assert.Equal(HttpStatusCode.BadRequest, delete.StatusCode);
        Assert.Null((await create.Content.ReadFromJsonAsync<Category>(Cancellation))!.IsSystem);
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
    public async Task Upload_checks_the_content_and_not_the_declared_type()
    {
        var response = await UploadAsync("<script>alert(1)</script>"u8.ToArray());
        var result = await response.Content.ReadFromJsonAsync<ImageUploadResult>(Cancellation);

        Assert.Empty(result!.Images);
        Assert.Single(result.Errors);
    }

    private async Task<Category> GetSystemCategoryAsync()
    {
        var categories = await api.Visitor.GetFromJsonAsync<List<Category>>("/api/categories", Cancellation);
        return categories!.Single(c => c.IsSystem == true);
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
