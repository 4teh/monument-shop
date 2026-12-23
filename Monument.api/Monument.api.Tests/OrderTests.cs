using Monument.Api.Contracts;
using Monument.Api.Models;
using System.Net;
using System.Net.Http.Json;

namespace Monument.Api.Tests;

public class OrderTests(ApiFixture api)
{
    private static CancellationToken Cancellation => TestContext.Current.CancellationToken;

    private Task<HttpResponseMessage> PostAsync(CreateOrderRequest request) =>
        api.Visitor.PostAsJsonAsync("/api/orders", request, ApiFixture.Json, Cancellation);

    private static CreateOrderRequest RequestFor(params CreateOrderItem[] items) => new()
    {
        Items = [.. items],
        CustomerName = "Олена",
        CustomerPhone = "+380 (50) 111-22-33"
    };

    private async Task<OrderResponse> CreateOrderAsync(params CreateOrderItem[] items)
    {
        var response = await PostAsync(RequestFor(items));
        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        var created = await response.Content.ReadFromJsonAsync<OrderTracking>(ApiFixture.Json, Cancellation);
        return (await SearchAsync(created!.Number)).Items.Single();
    }

    private async Task<PagedResponse<OrderResponse>> SearchAsync(string search, string filter = "") =>
        (await api.Admin.GetFromJsonAsync<PagedResponse<OrderResponse>>(
            $"/api/orders?search={Uri.EscapeDataString(search)}{filter}", ApiFixture.Json, Cancellation))!;

    [Fact]
    public async Task Create_takes_prices_from_catalog_and_merges_equal_items()
    {
        var first = await api.CreateProductAsync(price: 1500);
        var second = await api.CreateProductAsync(price: 200);

        var order = await CreateOrderAsync(
            new() { ProductId = first.Id, Quantity = 1 },
            new() { ProductId = second.Id, Quantity = 3 },
            new() { ProductId = first.Id, Quantity = 1 });

        Assert.Equal([first.Id, second.Id], order.Items.Select(i => i.ProductId));
        Assert.Equal(2 * 1500 + 3 * 200, order.TotalPrice);
        Assert.Equal(OrderStatus.Pending, order.Status);
        Assert.Matches("^GS-[2-9A-Z]{7}$", order.Number);
    }

    [Theory]
    [InlineData(0)]
    [InlineData(-5)]
    [InlineData(101)]
    public async Task Create_rejects_invalid_quantity(int quantity)
    {
        var product = await api.CreateProductAsync();

        var response = await PostAsync(RequestFor(new CreateOrderItem { ProductId = product.Id, Quantity = quantity }));

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task Create_with_the_same_key_returns_the_first_order()
    {
        var product = await api.CreateProductAsync();
        var request = RequestFor(new CreateOrderItem { ProductId = product.Id, Quantity = 1 });
        var before = await GetStatisticsAsync();
        var key = Guid.NewGuid().ToString();

        var concurrent = await Task.WhenAll(Enumerable.Range(0, 5).Select(_ => PostWithKeyAsync(request, key)));
        var repeated = await PostWithKeyAsync(request, key);
        var other = await PostWithKeyAsync(request, Guid.NewGuid().ToString());

        Assert.All(concurrent, order => Assert.Equal(repeated.Number, order.Number));
        Assert.NotEqual(repeated.Number, other.Number);
        Assert.Equal(before.TotalOrders + 2, (await GetStatisticsAsync()).TotalOrders);
    }

    [Fact]
    public async Task Create_rejects_a_used_key_for_another_order()
    {
        var product = await api.CreateProductAsync();
        var key = Guid.NewGuid().ToString();
        await PostWithKeyAsync(RequestFor(new CreateOrderItem { ProductId = product.Id, Quantity = 1 }), key);

        var response = await SendWithKeyAsync(RequestFor(new CreateOrderItem { ProductId = product.Id, Quantity = 2 }), key);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.DoesNotContain("Олена", await response.Content.ReadAsStringAsync(Cancellation));
    }

    [Theory]
    [InlineData("deliveryType", 99)]
    [InlineData("paymentMethod", 0)]
    [InlineData("customerPhone", "---------")]
    [InlineData("customerPhone", "+380 50 111")]
    public async Task Create_rejects_unknown_options_and_phones_without_enough_digits(string field, object value)
    {
        var product = await api.CreateProductAsync();
        var body = new Dictionary<string, object>
        {
            ["items"] = new[] { new { productId = product.Id, quantity = 1 } },
            ["customerName"] = "Олена",
            ["customerPhone"] = "0501112233",
            [field] = value
        };

        var response = await api.Visitor.PostAsJsonAsync("/api/orders", body, Cancellation);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task Create_rejects_unknown_product()
    {
        var response = await PostAsync(RequestFor(new CreateOrderItem { ProductId = Guid.NewGuid(), Quantity = 1 }));

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Contains("Оновіть кошик", await ReadDetailAsync(response));
    }

    [Fact]
    public async Task Create_requires_address_for_delivery()
    {
        var product = await api.CreateProductAsync();
        var request = RequestFor(new CreateOrderItem { ProductId = product.Id, Quantity = 1 });
        request.DeliveryType = DeliveryType.Delivery;

        var response = await PostAsync(request);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Theory]
    [InlineData("0501112233", HttpStatusCode.OK)]
    [InlineData("+380501112233", HttpStatusCode.OK)]
    [InlineData("0509999999", HttpStatusCode.NotFound)]
    [InlineData("33", HttpStatusCode.NotFound)]
    public async Task Track_requires_the_phone_of_the_order(string phone, HttpStatusCode expected)
    {
        var product = await api.CreateProductAsync();
        var order = await CreateOrderAsync(new CreateOrderItem { ProductId = product.Id, Quantity = 1 });

        var response = await api.Visitor.PostAsJsonAsync(
            "/api/orders/track", new TrackOrderRequest(order.Number.ToLowerInvariant(), phone), Cancellation);

        Assert.Equal(expected, response.StatusCode);
        Assert.DoesNotContain("Олена", await response.Content.ReadAsStringAsync(Cancellation));
    }

    [Fact]
    public async Task Update_changes_only_status_deadline_and_notes()
    {
        var product = await api.CreateProductAsync(price: 700);
        var order = await CreateOrderAsync(new CreateOrderItem { ProductId = product.Id, Quantity = 1 });

        var response = await api.Admin.PutAsJsonAsync($"/api/orders/{order.Id}",
            new { status = "completed", notes = "Готово", totalPrice = 1, customerName = "Хтось" }, Cancellation);
        var updated = await response.Content.ReadFromJsonAsync<OrderResponse>(ApiFixture.Json, Cancellation);

        Assert.Equal(OrderStatus.Completed, updated!.Status);
        Assert.Equal("Готово", updated.Notes);
        Assert.Equal(700, updated.TotalPrice);
        Assert.Equal("Олена", updated.CustomerName);
    }

    [Fact]
    public async Task Update_without_a_status_does_not_reset_the_order()
    {
        var product = await api.CreateProductAsync();
        var order = await CreateOrderAsync(new CreateOrderItem { ProductId = product.Id, Quantity = 1 });
        await api.Admin.PutAsJsonAsync($"/api/orders/{order.Id}", new { status = "completed" }, Cancellation);

        var response = await api.Admin.PutAsJsonAsync($"/api/orders/{order.Id}", new { notes = "Дзвонили" }, Cancellation);
        var current = await api.Admin.GetFromJsonAsync<OrderResponse>($"/api/orders/{order.Id}", ApiFixture.Json, Cancellation);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Equal(OrderStatus.Completed, current!.Status);
    }

    [Fact]
    public async Task Staff_finds_orders_by_customer_and_status()
    {
        var product = await api.CreateProductAsync();
        var request = RequestFor(new CreateOrderItem { ProductId = product.Id, Quantity = 1 });
        request.CustomerName = "Ярослава (Рівне)";
        await PostAsync(request);
        await PostAsync(request);

        var found = await SearchAsync("ярослава (");
        await api.Admin.PutAsJsonAsync($"/api/orders/{found.Items[0].Id}", new { status = "cancelled" }, Cancellation);

        Assert.Equal(2, found.TotalItems);
        Assert.Equal(1, (await SearchAsync("Ярослава", "&status=cancelled")).TotalItems);
        Assert.Equal(2, (await SearchAsync("Ярослава", "&pageSize=1")).TotalPages);
        Assert.Equal(0, (await SearchAsync(".*")).TotalItems);
    }

    [Fact]
    public async Task Planned_orders_are_active_and_sorted_by_deadline()
    {
        var product = await api.CreateProductAsync();
        var orders = new List<OrderResponse>();
        foreach (var (status, day) in new[] { ("inProgress", 20), ("pending", 10), ("completed", 5) })
        {
            var order = await CreateOrderAsync(new CreateOrderItem { ProductId = product.Id, Quantity = 1 });
            var completionDate = new DateTime(2030, 1, day, 0, 0, 0, DateTimeKind.Utc);
            await api.Admin.PutAsJsonAsync($"/api/orders/{order.Id}", new { status, completionDate }, Cancellation);
            orders.Add(order);
        }

        var planned = await api.Admin.GetFromJsonAsync<List<OrderResponse>>("/api/orders/planned", ApiFixture.Json, Cancellation);

        Assert.Equal([orders[1].Id, orders[0].Id], planned!.Select(o => o.Id));
    }

    [Fact]
    public async Task Statistics_count_revenue_of_completed_orders_only()
    {
        var before = await GetStatisticsAsync();
        var product = await api.CreateProductAsync(price: 900);
        var completed = await CreateOrderAsync(new CreateOrderItem { ProductId = product.Id, Quantity = 2 });
        await CreateOrderAsync(new CreateOrderItem { ProductId = product.Id, Quantity = 1 });
        await api.Admin.PutAsJsonAsync($"/api/orders/{completed.Id}", new { status = "completed" }, Cancellation);

        var after = await GetStatisticsAsync();

        Assert.Equal(before.TotalOrders + 2, after.TotalOrders);
        Assert.Equal(before.PendingOrders + 1, after.PendingOrders);
        Assert.Equal(before.TotalRevenue + 1800, after.TotalRevenue);
    }

    private async Task<OrderTracking> PostWithKeyAsync(CreateOrderRequest request, string key)
    {
        var response = await SendWithKeyAsync(request, key);
        response.EnsureSuccessStatusCode();
        return (await response.Content.ReadFromJsonAsync<OrderTracking>(ApiFixture.Json, Cancellation))!;
    }

    private Task<HttpResponseMessage> SendWithKeyAsync(CreateOrderRequest request, string key)
    {
        var message = new HttpRequestMessage(HttpMethod.Post, "/api/orders")
        {
            Content = JsonContent.Create(request, options: ApiFixture.Json),
            Headers = { { "Idempotency-Key", key } }
        };
        return api.Visitor.SendAsync(message, Cancellation);
    }

    private async Task<OrderStatistics> GetStatisticsAsync() =>
        (await api.Admin.GetFromJsonAsync<OrderStatistics>("/api/orders/statistics", ApiFixture.Json, Cancellation))!;

    private static async Task<string?> ReadDetailAsync(HttpResponseMessage response) =>
        (await response.Content.ReadFromJsonAsync<Microsoft.AspNetCore.Mvc.ProblemDetails>(Cancellation))!.Detail;
}
