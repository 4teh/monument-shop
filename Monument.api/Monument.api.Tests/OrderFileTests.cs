using Microsoft.Extensions.DependencyInjection;
using Monument.Api.Contracts;
using Monument.Api.Models;
using Monument.Api.Services;
using System.Net;
using System.Net.Http.Json;

namespace Monument.Api.Tests;

[Collection("Orders")]
public class OrderFileTests(ApiFixture api)
{
    private static CancellationToken Cancellation => TestContext.Current.CancellationToken;

    private static readonly byte[] Png = [0x89, .. "PNG\r\n"u8, 0x1A, .. "\n"u8, 1, 2, 3];

    [Fact]
    public async Task Pictures_of_an_order_are_seen_only_by_its_customer_and_the_staff()
    {
        var (customer, id) = await CreateOrderAsync("0671000030");
        var order = await ReadAsync<CustomerOrder>(await SendAsync(customer, $"/api/account/orders/{id}/files", "Фото для портрета", Png));
        var file = order.Messages.Single().Files.Single();
        var stranger = await api.LoginCustomerAsync("+48 671 000 030");

        Assert.Equal("Фото для портрета", order.Messages.Single().Text);
        Assert.Equal(Png, await customer.GetByteArrayAsync($"/api/account/orders/{id}/files/{file.Id}", Cancellation));
        Assert.Equal(Png, await api.Admin.GetByteArrayAsync($"/api/orders/{id}/files/{file.Id}", Cancellation));
        Assert.Equal(HttpStatusCode.NotFound, (await stranger.GetAsync($"/api/account/orders/{id}/files/{file.Id}", Cancellation)).StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await api.Visitor.GetAsync($"/api/images/{file.Id}", Cancellation)).StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, (await api.Visitor.GetAsync($"/api/orders/{id}/files/{file.Id}", Cancellation)).StatusCode);
    }

    [Fact]
    public async Task Cleanup_of_unused_images_keeps_the_pictures_of_orders()
    {
        var (customer, id) = await CreateOrderAsync("0671000031");
        var order = await ReadAsync<CustomerOrder>(await SendAsync(customer, $"/api/account/orders/{id}/files", null, Png));

        await using (var scope = api.Services.CreateAsyncScope())
            await scope.ServiceProvider.GetRequiredService<ImageService>().DeleteAbandonedAsync(DateTime.UtcNow.AddMinutes(1), Cancellation);

        var file = order.Messages.Single().Files.Single();
        Assert.Equal(HttpStatusCode.OK, (await customer.GetAsync($"/api/account/orders/{id}/files/{file.Id}", Cancellation)).StatusCode);
    }

    [Fact]
    public async Task A_file_that_is_not_a_picture_is_refused_and_nothing_is_kept()
    {
        var (customer, id) = await CreateOrderAsync("0671000032");

        var response = await SendAsync(customer, $"/api/account/orders/{id}/files", "Документ", "%PDF-1.7"u8.ToArray());

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Empty((await GetOrdersAsync(customer)).Single().Messages);
    }

    [Fact]
    public async Task Customer_approves_a_sketch_once_and_the_first_stage_is_marked()
    {
        var (customer, id) = await CreateOrderAsync("0671000033");
        var sent = await ReadAsync<OrderResponse>(await SendAsync(api.Admin, $"/api/orders/{id}/files", "Ескіз", Png, asksApproval: true));
        var sketch = sent.Messages.Single();
        Assert.True(sketch.AsksApproval);
        Assert.Null(sketch.ApprovedAt);

        var approved = await ReadAsync<CustomerOrder>(await customer.PostAsync($"/api/account/orders/{id}/messages/{sketch.Id}/approval", null, Cancellation));
        var again = await customer.PostAsync($"/api/account/orders/{id}/messages/{sketch.Id}/approval", null, Cancellation);

        Assert.NotNull(approved.Messages.Single().ApprovedAt);
        Assert.Equal([ProductionStage.SketchApproved], approved.Stages.Select(s => s.Stage));
        Assert.Equal(HttpStatusCode.BadRequest, again.StatusCode);
        Assert.True((await api.Admin.GetFromJsonAsync<OrderResponse>($"/api/orders/{id}", ApiFixture.Json, Cancellation))!.HasUnreadMessage);
    }

    [Fact]
    public async Task A_customer_cannot_ask_to_approve_and_cannot_approve_a_plain_message()
    {
        var (customer, id) = await CreateOrderAsync("0671000034");
        var sent = await ReadAsync<CustomerOrder>(await SendAsync(customer, $"/api/account/orders/{id}/files", null, Png, asksApproval: true));
        var message = sent.Messages.Single();

        var response = await customer.PostAsync($"/api/account/orders/{id}/messages/{message.Id}/approval", null, Cancellation);

        Assert.False(message.AsksApproval);
        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    private async Task<(HttpClient Customer, Guid OrderId)> CreateOrderAsync(string phone)
    {
        var product = await api.CreateProductAsync();
        (await api.Visitor.PostAsJsonAsync("/api/orders", new CreateOrderRequest
        {
            Items = [new() { ProductId = product.Id, Quantity = 1 }],
            CustomerName = "Олена",
            CustomerPhone = phone
        }, ApiFixture.Json, Cancellation)).EnsureSuccessStatusCode();
        var customer = await api.LoginCustomerAsync(phone);
        return (customer, (await GetOrdersAsync(customer)).Single().Id);
    }

    private static async Task<List<CustomerOrder>> GetOrdersAsync(HttpClient customer) =>
        (await customer.GetFromJsonAsync<List<CustomerOrder>>("/api/account/orders", ApiFixture.Json, Cancellation))!;

    private static Task<HttpResponseMessage> SendAsync(HttpClient client, string path, string? text, byte[] file, bool asksApproval = false)
    {
        var form = new MultipartFormDataContent { { new ByteArrayContent(file), "files", "photo.png" } };
        if (text != null)
            form.Add(new StringContent(text), "text");
        if (asksApproval)
            form.Add(new StringContent("true"), "asksApproval");
        return client.PostAsync(path, form, Cancellation);
    }

    private static async Task<T> ReadAsync<T>(HttpResponseMessage response)
    {
        response.EnsureSuccessStatusCode();
        return (await response.Content.ReadFromJsonAsync<T>(ApiFixture.Json, Cancellation))!;
    }
}
