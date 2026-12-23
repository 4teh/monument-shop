using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.DependencyInjection;
using Monument.Api.Contracts;
using Monument.Api.Models;
using Monument.Api.Services.Payments;
using System.Net;
using System.Net.Http.Json;

namespace Monument.Api.Tests;

[Collection("Orders")]
public class PaymentTests(ApiFixture api)
{
    private const string Phone = "0501112233";

    private static CancellationToken Cancellation => TestContext.Current.CancellationToken;

    [Theory]
    [InlineData(FakePaymentScenario.Approve, PaymentStatus.Paid)]
    [InlineData(FakePaymentScenario.Decline, PaymentStatus.Failed)]
    public async Task Bank_reports_the_result_to_the_order(FakePaymentScenario scenario, PaymentStatus expected)
    {
        var number = await CreateOrderAsync();
        var id = await StartAsync(number);
        Assert.Equal(PaymentStatus.Pending, (await TrackAsync(number)).PaymentStatus);

        var charge = await api.Visitor.PostAsJsonAsync($"/api/payments/{id}/fake-charge", new FakeChargeRequest(scenario), ApiFixture.Json, Cancellation);
        Assert.Equal(HttpStatusCode.Accepted, charge.StatusCode);
        for (var i = 0; i < 50 && (await GetAsync(id)).Status == PaymentStatus.Pending; i++)
            await Task.Delay(100, Cancellation);

        Assert.Equal(expected, (await GetAsync(id)).Status);
        Assert.Equal(expected, (await TrackAsync(number)).PaymentStatus);
        Assert.Equal(OrderStatus.Pending, (await TrackAsync(number)).Status);
    }

    [Fact]
    public async Task Clicks_at_the_same_time_start_one_payment()
    {
        var number = await CreateOrderAsync();

        var ids = await Task.WhenAll(Enumerable.Range(0, 5).Select(_ => StartAsync(number)));

        Assert.Single(ids.Distinct());
        Assert.Single((await FindOrderAsync(number)).Payments);
    }

    [Fact]
    public async Task Repeated_notifications_change_the_order_once()
    {
        var number = await CreateOrderAsync();
        var id = await StartAsync(number);

        var responses = await Task.WhenAll(Enumerable.Range(0, 5).Select(i => NotifyAsync(new(id, true, 1500, $"T{i}"))));
        var first = (await FindOrderAsync(number)).Payments.Single();
        var contradicting = await NotifyAsync(new(id, false, 1500, "late"));
        var payment = (await FindOrderAsync(number)).Payments.Single();

        Assert.All(responses, response => Assert.Equal(HttpStatusCode.OK, response.StatusCode));
        Assert.Equal(HttpStatusCode.OK, contradicting.StatusCode);
        Assert.Equal(PaymentStatus.Paid, payment.Status);
        Assert.Equal(first, payment);
    }

    [Fact]
    public async Task Notification_is_rejected_when_forged_or_for_another_amount()
    {
        var number = await CreateOrderAsync();
        var id = await StartAsync(number);

        var unsigned = await NotifyAsync(new(id, true, 1500, "T"), signature: null);
        var forged = await NotifyAsync(new(id, true, 1500, "T"), signature: new string('A', 64));
        var otherAmount = await NotifyAsync(new(id, true, 1, "T"));
        var unknown = await NotifyAsync(new(Guid.NewGuid(), true, 1500, "T"));

        Assert.All([unsigned, forged, otherAmount, unknown], response => Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode));
        Assert.Equal(PaymentStatus.Pending, (await GetAsync(id)).Status);
    }

    [Fact]
    public async Task Customer_can_try_again_after_a_failure_but_not_after_success()
    {
        var number = await CreateOrderAsync();
        var first = await StartAsync(number);
        await NotifyAsync(new(first, false, 1500, "T1"));
        var second = await StartAsync(number);
        await NotifyAsync(new(second, true, 1500, "T2"));

        var third = await PostStartAsync(number, Phone);

        Assert.NotEqual(first, second);
        Assert.Equal(HttpStatusCode.BadRequest, third.StatusCode);
        Assert.Contains("вже оплачено", await third.Content.ReadAsStringAsync(Cancellation));
        Assert.Equal([PaymentStatus.Failed, PaymentStatus.Paid], (await FindOrderAsync(number)).Payments.Select(p => p.Status));
    }

    [Fact]
    public async Task Payment_starts_only_for_the_customer_of_an_open_order_paid_online()
    {
        var online = await CreateOrderAsync();
        var cash = await CreateOrderAsync(PaymentMethod.Cash);
        var cancelled = await CreateOrderAsync();
        await SetStatusAsync(cancelled, "cancelled");

        Assert.Equal(HttpStatusCode.NotFound, (await PostStartAsync(online, "0509999999")).StatusCode);
        Assert.Equal(HttpStatusCode.BadRequest, (await PostStartAsync(cash, Phone)).StatusCode);
        Assert.Equal(HttpStatusCode.BadRequest, (await PostStartAsync(cancelled, Phone)).StatusCode);
        Assert.Null((await TrackAsync(cash)).PaymentStatus);
    }

    [Fact]
    public async Task Money_that_came_after_the_cancellation_is_not_lost()
    {
        var number = await CreateOrderAsync();
        var id = await StartAsync(number);
        await SetStatusAsync(number, "cancelled");

        await NotifyAsync(new(id, true, 1500, "T"));

        var order = await FindOrderAsync(number);
        Assert.Equal((OrderStatus.Cancelled, PaymentStatus.Paid), (order.Status, order.PaymentStatus!.Value));
    }

    [Fact]
    public async Task Statistics_count_money_paid_online_until_the_order_is_cancelled()
    {
        var before = await GetPaidOnlineAsync();
        var number = await CreateOrderAsync();
        var failed = await StartAsync(number);
        await NotifyAsync(new(failed, false, 1500, "T1"));
        await NotifyAsync(new(await StartAsync(number), true, 1500, "T2"));

        Assert.Equal(before + 1500, await GetPaidOnlineAsync());
        await SetStatusAsync(number, "cancelled");
        Assert.Equal(before, await GetPaidOnlineAsync());
    }

    private async Task<decimal> GetPaidOnlineAsync() =>
        (await api.Admin.GetFromJsonAsync<OrderStatistics>("/api/orders/statistics", ApiFixture.Json, Cancellation))!.PaidOnline;

    [Fact]
    public async Task Paid_order_cannot_be_deleted()
    {
        var number = await CreateOrderAsync();
        await NotifyAsync(new(await StartAsync(number), true, 1500, "T"));
        var order = await FindOrderAsync(number);

        var response = await api.Admin.DeleteAsync($"/api/orders/{order.Id}", Cancellation);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Equal(PaymentStatus.Paid, (await FindOrderAsync(number)).PaymentStatus);
    }

    [Fact]
    public async Task Without_a_provider_there_is_no_online_payment()
    {
        var product = await api.CreateProductAsync();
        await using var host = api.WithWebHostBuilder(builder => builder.UseSetting("Payments:Provider", "None"));
        var client = host.CreateClient();

        var methods = await client.GetFromJsonAsync<List<PaymentMethod>>("/api/payments/methods", ApiFixture.Json, Cancellation);
        var order = await client.PostAsJsonAsync("/api/orders", RequestFor(product.Id, PaymentMethod.Online), ApiFixture.Json, Cancellation);
        var webhook = await client.PostAsync("/api/payments/webhook", new StringContent("{}"), Cancellation);

        Assert.Equal([PaymentMethod.Cash, PaymentMethod.BankTransfer], methods!);
        Assert.Equal(HttpStatusCode.BadRequest, order.StatusCode);
        Assert.Equal(HttpStatusCode.BadRequest, webhook.StatusCode);
    }

    private static CreateOrderRequest RequestFor(Guid productId, PaymentMethod method) => new()
    {
        Items = [new() { ProductId = productId, Quantity = 1 }],
        CustomerName = "Олена",
        CustomerPhone = Phone,
        PaymentMethod = method
    };

    private async Task<string> CreateOrderAsync(PaymentMethod method = PaymentMethod.Online)
    {
        var product = await api.CreateProductAsync(price: 1500);
        var response = await api.Visitor.PostAsJsonAsync("/api/orders", RequestFor(product.Id, method), ApiFixture.Json, Cancellation);
        response.EnsureSuccessStatusCode();
        return (await response.Content.ReadFromJsonAsync<OrderTracking>(ApiFixture.Json, Cancellation))!.Number;
    }

    private Task<HttpResponseMessage> PostStartAsync(string number, string phone) =>
        api.Visitor.PostAsJsonAsync("/api/payments", new StartPaymentRequest(number, phone), Cancellation);

    private async Task<Guid> StartAsync(string number)
    {
        var response = await PostStartAsync(number, Phone);
        response.EnsureSuccessStatusCode();
        var checkout = await response.Content.ReadFromJsonAsync<CheckoutResponse>(Cancellation);
        return Guid.Parse(checkout!.Url.Split('/')[^1]);
    }

    private async Task<PaymentResponse> GetAsync(Guid id) =>
        (await api.Visitor.GetFromJsonAsync<PaymentResponse>($"/api/payments/{id}", ApiFixture.Json, Cancellation))!;

    private async Task<OrderTracking> TrackAsync(string number)
    {
        var response = await api.Visitor.PostAsJsonAsync("/api/orders/track", new TrackOrderRequest(number, Phone), Cancellation);
        return (await response.Content.ReadFromJsonAsync<OrderTracking>(ApiFixture.Json, Cancellation))!;
    }

    private async Task<OrderResponse> FindOrderAsync(string number) =>
        (await api.Admin.GetFromJsonAsync<PagedResponse<OrderResponse>>($"/api/orders?search={number}", ApiFixture.Json, Cancellation))!.Items.Single();

    private async Task SetStatusAsync(string number, string status)
    {
        var response = await api.Admin.PutAsJsonAsync($"/api/orders/{(await FindOrderAsync(number)).Id}", new { status }, Cancellation);
        response.EnsureSuccessStatusCode();
    }

    private Task<HttpResponseMessage> NotifyAsync(PaymentNotification notification)
    {
        var (_, signature) = api.Services.GetRequiredService<FakePaymentGateway>().CreateNotification(notification);
        return NotifyAsync(notification, signature);
    }

    private Task<HttpResponseMessage> NotifyAsync(PaymentNotification notification, string? signature)
    {
        var (body, _) = api.Services.GetRequiredService<FakePaymentGateway>().CreateNotification(notification);
        var message = new HttpRequestMessage(HttpMethod.Post, "/api/payments/webhook") { Content = new StringContent(body) };
        if (signature != null)
            message.Headers.Add("X-Signature", signature);
        return api.Visitor.SendAsync(message, Cancellation);
    }
}
