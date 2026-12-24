using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Extensions.DependencyInjection;
using MongoDB.Driver;
using Monument.Api.Contracts;
using Monument.Api.Data;
using Monument.Api.Models;
using Monument.Api.Services.Accounts;
using System.Net;
using System.Net.Http.Json;

namespace Monument.Api.Tests;

[Collection("Orders")]
public class AccountTests(ApiFixture api)
{
    private static CancellationToken Cancellation => TestContext.Current.CancellationToken;

    [Fact]
    public async Task Customer_sees_all_orders_of_the_phone_and_no_others()
    {
        await CreateOrderAsync("0671000001");
        await CreateOrderAsync("+380 67 100 00 01");
        await CreateOrderAsync("0671000002");

        var customer = await api.LoginCustomerAsync("067 100 00 01");
        var orders = await GetOrdersAsync(customer);

        Assert.Equal(2, orders.Count);
        Assert.All(orders, order => Assert.Equal("м. Рівне", order.DeliveryAddress));
    }

    [Fact]
    public async Task Tokens_of_customers_and_staff_do_not_replace_each_other()
    {
        var customer = await api.LoginCustomerAsync("0671000003");

        Assert.Equal(HttpStatusCode.Unauthorized, (await customer.GetAsync("/api/orders", Cancellation)).StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, (await customer.GetAsync("/api/auth/profile", Cancellation)).StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, (await api.Admin.GetAsync("/api/account/orders", Cancellation)).StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, (await api.Visitor.GetAsync("/api/account/orders", Cancellation)).StatusCode);
    }

    [Fact]
    public async Task Code_works_once()
    {
        const string phone = "0671000004";
        var code = await SendCodeAsync(phone);

        var logins = await Task.WhenAll(Enumerable.Range(0, 5).Select(_ => LoginAsync(phone, code)));

        Assert.Single(logins, login => login.StatusCode == HttpStatusCode.OK);
        Assert.Equal(HttpStatusCode.BadRequest, (await LoginAsync(phone, code)).StatusCode);
    }

    [Fact]
    public async Task Code_stops_working_after_five_wrong_attempts()
    {
        const string phone = "0671000005";
        var code = await SendCodeAsync(phone);

        for (var i = 0; i < 5; i++)
            Assert.Contains("Невірний код", await (await LoginAsync(phone, "wrong")).Content.ReadAsStringAsync(Cancellation));

        Assert.Equal(HttpStatusCode.BadRequest, (await LoginAsync(phone, code)).StatusCode);
    }

    [Fact]
    public async Task Code_expires_and_belongs_to_its_phone()
    {
        const string phone = "0671000006";
        var code = await SendCodeAsync(phone);
        await SendCodeAsync("0671000007");
        Assert.Equal(HttpStatusCode.BadRequest, (await LoginAsync("0671000007", code)).StatusCode);

        await ChangeCodeAsync(phone, Builders<PhoneCode>.Update.Set(c => c.ExpiresAt, DateTime.UtcNow.AddSeconds(-1)));

        Assert.Equal(HttpStatusCode.BadRequest, (await LoginAsync(phone, code)).StatusCode);
    }

    [Fact]
    public async Task Codes_are_limited_by_minute_and_by_day()
    {
        const string phone = "0671000008";
        var first = await SendCodeAsync(phone);
        Assert.Contains("за хвилину", await ReadRefusalAsync(phone));

        await ChangeCodeAsync(phone, Builders<PhoneCode>.Update.Set(c => c.SentAt, DateTime.UtcNow.AddMinutes(-2)));
        var second = await SendCodeAsync(phone);
        await ChangeCodeAsync(phone, Builders<PhoneCode>.Update.Set(c => c.SentAt, DateTime.UtcNow.AddMinutes(-2)).Set(c => c.SentCount, 10));
        Assert.Contains("за добу", await ReadRefusalAsync(phone));

        if (first != second)
            Assert.Equal(HttpStatusCode.BadRequest, (await LoginAsync(phone, first)).StatusCode);
        Assert.Equal(HttpStatusCode.OK, (await LoginAsync(phone, second)).StatusCode);
    }

    [Fact]
    public async Task Without_a_provider_there_are_no_accounts()
    {
        await using var host = api.WithWebHostBuilder(builder => builder.UseSetting("Sms:Provider", "None"));

        var response = await host.CreateClient().PostAsJsonAsync("/api/account/codes", new PhoneCodeRequest("0671000009"), Cancellation);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Contains("недоступний", await response.Content.ReadAsStringAsync(Cancellation));
    }

    [Fact]
    public async Task Customer_and_staff_talk_about_the_order()
    {
        await CreateOrderAsync("0671000010");
        var customer = await api.LoginCustomerAsync("0671000010");
        var id = (await GetOrdersAsync(customer)).Single().Id;

        await SendMessageAsync(customer, $"/api/account/orders/{id}/messages", " Зробіть висоту 110 см ");
        var unread = await GetStaffOrderAsync(id);
        var filtered = await api.Admin.GetFromJsonAsync<PagedResponse<OrderResponse>>("/api/orders?onlyUnread=true", ApiFixture.Json, Cancellation);
        await SendMessageAsync(api.Admin, $"/api/orders/{id}/messages", "Зробимо");

        Assert.True(unread.HasUnreadMessage);
        Assert.Contains(filtered!.Items, order => order.Id == id);
        Assert.Equal(
            [(MessageAuthor.Customer, "Зробіть висоту 110 см"), (MessageAuthor.Staff, "Зробимо")],
            (await GetOrdersAsync(customer)).Single().Messages.Select(m => (m.Author, m.Text)));
    }

    [Fact]
    public async Task Message_that_was_not_on_the_screen_stays_unread()
    {
        await CreateOrderAsync("0671000011");
        var customer = await api.LoginCustomerAsync("0671000011");
        var id = (await GetOrdersAsync(customer)).Single().Id;
        await SendMessageAsync(customer, $"/api/account/orders/{id}/messages", "Перше");
        await SendMessageAsync(customer, $"/api/account/orders/{id}/messages", "Друге");

        await MarkAsReadAsync(id, count: 1);
        Assert.True((await GetStaffOrderAsync(id)).HasUnreadMessage);

        await MarkAsReadAsync(id, count: 2);
        Assert.False((await GetStaffOrderAsync(id)).HasUnreadMessage);
    }

    [Fact]
    public async Task Customer_cannot_write_to_the_order_of_another_phone()
    {
        await CreateOrderAsync("0671000012");
        var id = (await GetOrdersAsync(await api.LoginCustomerAsync("0671000012"))).Single().Id;
        var stranger = await api.LoginCustomerAsync("+48 671 000 012");

        var response = await stranger.PostAsJsonAsync($"/api/account/orders/{id}/messages", new OrderMessageRequest("Скасуйте"), Cancellation);

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
        Assert.Empty((await GetStaffOrderAsync(id)).Messages);
    }

    [Fact]
    public async Task Conversation_has_a_limit()
    {
        await CreateOrderAsync("0671000013");
        var customer = await api.LoginCustomerAsync("0671000013");
        var id = (await GetOrdersAsync(customer)).Single().Id;
        await using (var scope = api.Services.CreateAsyncScope())
        {
            await scope.ServiceProvider.GetRequiredService<MongoContext>().Orders.UpdateOneAsync(
                o => o.Id == id,
                Builders<Order>.Update.Set(o => o.Messages, Enumerable.Repeat(new OrderMessage { Text = "Ще" }, 200).ToList()),
                cancellationToken: Cancellation);
        }

        var response = await customer.PostAsJsonAsync($"/api/account/orders/{id}/messages", new OrderMessageRequest("Ще"), Cancellation);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task Migration_opens_old_orders_and_updates_only_untouched_texts()
    {
        await CreateOrderAsync("0671000014");
        await using var scope = api.Services.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<MongoContext>();
        await db.Orders.UpdateOneAsync(o => o.CustomerPhone == "0671000014", Builders<Order>.Update.Unset(o => o.CustomerPhoneKey), cancellationToken: Cancellation);
        var old = new SiteSettings
        {
            Questions =
            [
                new() { Question = "Своє", Answer = "Відкрийте «Статус замовлення»." },
                new() { Question = "Де?", Answer = "Відкрийте «Статус замовлення» та введіть номер замовлення й телефон, який ви вказали." }
            ]
        };
        await db.SiteSettings.InsertOneAsync(old, cancellationToken: Cancellation);

        await scope.ServiceProvider.GetRequiredService<DatabaseMigrations>().RunAsync();

        var updated = await db.SiteSettings.FindOneAndDeleteAsync<SiteSettings>(s => s.Id == old.Id, cancellationToken: Cancellation);
        Assert.Equal(["Відкрийте «Статус замовлення».", SeedData.OrderStatusAnswer], updated.Questions.Select(q => q.Answer));
        Assert.Single(await GetOrdersAsync(await api.LoginCustomerAsync("0671000014")));
    }

    [Fact]
    public async Task Customer_sees_a_new_answer_until_it_was_on_the_screen()
    {
        await CreateOrderAsync("0671000015");
        var customer = await api.LoginCustomerAsync("0671000015");
        var id = (await GetOrdersAsync(customer)).Single().Id;
        await SendMessageAsync(customer, $"/api/account/orders/{id}/messages", "Зробіть висоту 110 см");
        Assert.False((await GetOrdersAsync(customer)).Single().HasUnreadReply);

        await SendMessageAsync(api.Admin, $"/api/orders/{id}/messages", "Зробимо");
        await SendMessageAsync(api.Admin, $"/api/orders/{id}/messages", "Ескіз надішлемо завтра");
        Assert.True((await GetOrdersAsync(customer)).Single().HasUnreadReply);
        Assert.Equal(1, (await GetUnreadAsync(customer)).Count);

        // The second answer came after the page was loaded.
        await MarkReplyAsReadAsync(customer, id, count: 2);
        Assert.Equal(1, (await GetUnreadAsync(customer)).Count);

        await MarkReplyAsReadAsync(customer, id, count: 3);
        Assert.False((await GetOrdersAsync(customer)).Single().HasUnreadReply);
        Assert.Equal(0, (await GetUnreadAsync(customer)).Count);
        // The wish of the customer is still new for the staff.
        Assert.True((await GetStaffOrderAsync(id)).HasUnreadMessage);
    }

    [Fact]
    public async Task Customer_cannot_mark_answers_in_the_order_of_another_phone()
    {
        await CreateOrderAsync("0671000016");
        var owner = await api.LoginCustomerAsync("0671000016");
        var id = (await GetOrdersAsync(owner)).Single().Id;
        await SendMessageAsync(api.Admin, $"/api/orders/{id}/messages", "Зробимо");
        var stranger = await api.LoginCustomerAsync("+48 671 000 016");

        var response = await stranger.PatchAsJsonAsync($"/api/account/orders/{id}/messages/read", new MarkMessagesReadRequest(1), Cancellation);

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
        Assert.Equal(0, (await GetUnreadAsync(stranger)).Count);
        Assert.Equal(1, (await GetUnreadAsync(owner)).Count);
    }

    [Fact]
    public async Task Customer_sees_the_expected_date_only_while_the_order_is_open()
    {
        await CreateOrderAsync("0671000017");
        var customer = await api.LoginCustomerAsync("0671000017");
        var id = (await GetOrdersAsync(customer)).Single().Id;
        var date = new DateTime(2027, 3, 15, 0, 0, 0, DateTimeKind.Utc);

        await UpdateStatusAsync(id, OrderStatus.InProgress, date);
        Assert.Equal(date, (await GetOrdersAsync(customer)).Single().CompletionDate);

        await UpdateStatusAsync(id, OrderStatus.Completed, date);
        Assert.Null((await GetOrdersAsync(customer)).Single().CompletionDate);
    }

    [Fact]
    public async Task Customer_sees_the_stages_unless_the_order_is_cancelled()
    {
        await CreateOrderAsync("0671000021");
        var customer = await api.LoginCustomerAsync("0671000021");
        var id = (await GetOrdersAsync(customer)).Single().Id;

        await UpdateAsync(id, new UpdateOrderRequest { Status = OrderStatus.InProgress, Stage = ProductionStage.StoneReady });
        Assert.Equal([ProductionStage.SketchApproved, ProductionStage.StoneReady], (await GetOrdersAsync(customer)).Single().Stages.Select(s => s.Stage));

        await UpdateAsync(id, new UpdateOrderRequest { Status = OrderStatus.Cancelled, Stage = ProductionStage.StoneReady });
        Assert.Empty((await GetOrdersAsync(customer)).Single().Stages);
    }

    [Fact]
    public async Task Only_customers_get_a_message_and_the_answer_does_not_tell_who_they_are()
    {
        await CreateOrderAsync("0671000018");
        var gateway = new RecordingSmsGateway();
        await using var host = api.WithWebHostBuilder(builder =>
            builder.ConfigureTestServices(services => services.AddSingleton<ISmsGateway>(gateway)));
        var visitor = host.CreateClient();

        var customer = await visitor.PostAsJsonAsync("/api/account/codes", new PhoneCodeRequest("0671000018"), Cancellation);
        var stranger = await visitor.PostAsJsonAsync("/api/account/codes", new PhoneCodeRequest("0671000019"), Cancellation);

        Assert.Equal(HttpStatusCode.OK, customer.StatusCode);
        Assert.Equal(HttpStatusCode.OK, stranger.StatusCode);
        Assert.Equal(await customer.Content.ReadAsStringAsync(Cancellation), await stranger.Content.ReadAsStringAsync(Cancellation));
        Assert.Equal(["380671000018"], gateway.Phones);
    }

    [Fact]
    public async Task Signing_out_ends_every_session_of_the_phone()
    {
        await CreateOrderAsync("0671000020");
        var first = await api.LoginCustomerAsync("0671000020");
        await using (var scope = api.Services.CreateAsyncScope())
        {
            // The limit of one code a minute would stop a second sign in.
            await scope.ServiceProvider.GetRequiredService<MongoContext>().PhoneCodes.DeleteOneAsync(c => c.Phone == "380671000020", Cancellation);
        }
        var second = await api.LoginCustomerAsync("0671000020");

        (await first.PostAsync("/api/account/logout", null, Cancellation)).EnsureSuccessStatusCode();

        Assert.Equal(HttpStatusCode.Unauthorized, (await first.GetAsync("/api/account/orders", Cancellation)).StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, (await second.GetAsync("/api/account/orders", Cancellation)).StatusCode);
    }

    private async Task CreateOrderAsync(string phone)
    {
        var product = await api.CreateProductAsync();
        var response = await api.Visitor.PostAsJsonAsync("/api/orders", new CreateOrderRequest
        {
            Items = [new() { ProductId = product.Id, Quantity = 1 }],
            CustomerName = "Олена",
            CustomerPhone = phone,
            DeliveryType = DeliveryType.Delivery,
            DeliveryAddress = "м. Рівне"
        }, ApiFixture.Json, Cancellation);
        response.EnsureSuccessStatusCode();
    }

    private static async Task<List<CustomerOrder>> GetOrdersAsync(HttpClient customer) =>
        (await customer.GetFromJsonAsync<List<CustomerOrder>>("/api/account/orders", ApiFixture.Json, Cancellation))!;

    private async Task<OrderResponse> GetStaffOrderAsync(Guid id) =>
        (await api.Admin.GetFromJsonAsync<OrderResponse>($"/api/orders/{id}", ApiFixture.Json, Cancellation))!;

    private static async Task SendMessageAsync(HttpClient client, string path, string text) =>
        (await client.PostAsJsonAsync(path, new OrderMessageRequest(text), Cancellation)).EnsureSuccessStatusCode();

    private async Task MarkAsReadAsync(Guid id, int count) =>
        (await api.Admin.PatchAsJsonAsync($"/api/orders/{id}/messages/read", new MarkMessagesReadRequest(count), Cancellation)).EnsureSuccessStatusCode();

    private static async Task<UnreadReplies> GetUnreadAsync(HttpClient customer) =>
        (await customer.GetFromJsonAsync<UnreadReplies>("/api/account/orders/unread", ApiFixture.Json, Cancellation))!;

    private static async Task MarkReplyAsReadAsync(HttpClient customer, Guid id, int count) =>
        (await customer.PatchAsJsonAsync($"/api/account/orders/{id}/messages/read", new MarkMessagesReadRequest(count), Cancellation)).EnsureSuccessStatusCode();

    private Task UpdateStatusAsync(Guid id, OrderStatus status, DateTime completionDate) =>
        UpdateAsync(id, new UpdateOrderRequest { Status = status, CompletionDate = completionDate });

    private async Task UpdateAsync(Guid id, UpdateOrderRequest request) =>
        (await api.Admin.PutAsJsonAsync($"/api/orders/{id}", request, ApiFixture.Json, Cancellation)).EnsureSuccessStatusCode();

    private async Task<string> SendCodeAsync(string phone)
    {
        var response = await api.Visitor.PostAsJsonAsync("/api/account/codes", new PhoneCodeRequest(phone), Cancellation);
        response.EnsureSuccessStatusCode();
        return (await response.Content.ReadFromJsonAsync<PhoneCodeResponse>(ApiFixture.Json, Cancellation))!.DemoCode!;
    }

    private async Task<string> ReadRefusalAsync(string phone)
    {
        var response = await api.Visitor.PostAsJsonAsync("/api/account/codes", new PhoneCodeRequest(phone), Cancellation);
        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        return await response.Content.ReadAsStringAsync(Cancellation);
    }

    private Task<HttpResponseMessage> LoginAsync(string phone, string code) =>
        api.Visitor.PostAsJsonAsync("/api/account/login", new CustomerLoginRequest(phone, code), Cancellation);

    private async Task ChangeCodeAsync(string phone, UpdateDefinition<PhoneCode> update)
    {
        await using var scope = api.Services.CreateAsyncScope();
        var key = PhoneNumber.Normalize(phone);
        await scope.ServiceProvider.GetRequiredService<MongoContext>().PhoneCodes.UpdateOneAsync(c => c.Phone == key, update, cancellationToken: Cancellation);
    }
}

internal sealed class RecordingSmsGateway : ISmsGateway
{
    private readonly List<string> _phones = [];

    public IReadOnlyList<string> Phones
    {
        get { lock (_phones) return [.. _phones]; }
    }

    public Task SendAsync(string phone, string text, CancellationToken cancellationToken)
    {
        lock (_phones) _phones.Add(phone);
        return Task.CompletedTask;
    }
}
