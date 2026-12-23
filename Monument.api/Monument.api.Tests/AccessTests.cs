using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.DependencyInjection;
using MongoDB.Bson;
using MongoDB.Driver;
using Monument.Api.Contracts;
using Monument.Api.Data;
using Monument.Api.Models;
using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;

namespace Monument.Api.Tests;

[Collection("Orders")]
public class AccessTests(ApiFixture api)
{
    private static CancellationToken Cancellation => TestContext.Current.CancellationToken;

    public static TheoryData<string, string> StaffEndpoints => new()
    {
        { "GET", "orders" },
        { "GET", $"orders/{Guid.Empty}" },
        { "GET", "orders/statistics" },
        { "GET", "orders/planned" },
        { "PUT", $"orders/{Guid.Empty}" },
        { "DELETE", $"orders/{Guid.Empty}" },
        { "POST", $"orders/{Guid.Empty}/messages" },
        { "PATCH", $"orders/{Guid.Empty}/messages/read" },
        { "POST", "products" },
        { "PUT", $"products/{Guid.Empty}" },
        { "DELETE", $"products/{Guid.Empty}" },
        { "POST", "categories" },
        { "PUT", $"categories/{Guid.Empty}" },
        { "DELETE", $"categories/{Guid.Empty}" },
        { "POST", "materials" },
        { "PUT", $"materials/{Guid.Empty}" },
        { "DELETE", $"materials/{Guid.Empty}" },
        { "POST", "images" },
        { "PATCH", "settings/contact" },
        { "PATCH", "settings/about" },
        { "PATCH", "settings/delivery" },
        { "PATCH", "settings/order-guide" },
        { "GET", "messages" },
        { "GET", "messages/statistics" },
        { "PATCH", $"messages/{Guid.Empty}/read" },
        { "DELETE", $"messages/{Guid.Empty}" },
        { "GET", "auth/users" },
        { "POST", "auth/users" },
        { "POST", "auth/change-password" }
    };

    [Theory]
    [MemberData(nameof(StaffEndpoints))]
    public async Task Staff_endpoints_reject_visitors(string method, string path)
    {
        var request = new HttpRequestMessage(new HttpMethod(method), $"/api/{path}");
        if (path == "images")
            request.Content = new MultipartFormDataContent();

        var response = await api.Visitor.SendAsync(request, Cancellation);

        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    [Fact]
    public async Task Manager_works_with_orders_but_cannot_delete_them_or_change_the_catalog()
    {
        await api.CreateManagerAsync("manager", "manager-password");
        var manager = await api.LoginAsync("MANAGER", "manager-password");

        var orders = await manager.GetAsync("/api/orders", Cancellation);
        var update = await manager.PutAsJsonAsync($"/api/orders/{Guid.Empty}", new { status = "completed" }, Cancellation);
        var delete = await manager.DeleteAsync($"/api/orders/{Guid.Empty}", Cancellation);
        var category = await manager.PostAsJsonAsync("/api/categories", new { name = "Стели" }, Cancellation);

        Assert.Equal(HttpStatusCode.OK, orders.StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, update.StatusCode);
        Assert.Equal(HttpStatusCode.Forbidden, delete.StatusCode);
        Assert.Equal(HttpStatusCode.Forbidden, category.StatusCode);
    }

    [Fact]
    public async Task Disabled_user_loses_access_at_once()
    {
        var user = await api.CreateManagerAsync("former-manager", "manager-password");
        var manager = await api.LoginAsync("former-manager", "manager-password");
        var before = await manager.GetAsync("/api/orders", Cancellation);

        await api.Admin.PatchAsJsonAsync($"/api/auth/users/{user.Id}", new { isActive = false }, Cancellation);
        var after = await manager.GetAsync("/api/orders", Cancellation);

        Assert.Equal(HttpStatusCode.OK, before.StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, after.StatusCode);
    }

    [Fact]
    public async Task Usernames_are_unique_ignoring_case()
    {
        var response = await api.Admin.PostAsJsonAsync("/api/auth/users",
            new RegisterRequest("Admin", "some-password"), ApiFixture.Json, Cancellation);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task Login_rejects_a_wrong_password()
    {
        var response = await api.Visitor.PostAsJsonAsync("/api/auth/login", new LoginRequest("admin", "wrong"), Cancellation);

        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    [Fact]
    public async Task Validation_errors_name_the_fields_in_ukrainian()
    {
        var response = await api.Visitor.PostAsJsonAsync("/api/orders",
            new { customerName = " ", customerPhone = "123", customerEmail = "ні", items = new[] { new { quantity = 1 } } }, Cancellation);
        var problem = await response.Content.ReadFromJsonAsync<ValidationProblemDetails>(Cancellation);

        Assert.Equal(["Заповніть це поле"], problem!.Errors["customerName"]);
        Assert.Equal(["Наприклад, +380 50 111 22 33"], problem.Errors["customerPhone"]);
        Assert.Equal(["Некоректний email"], problem.Errors["customerEmail"]);
    }

    [Theory]
    [InlineData(5, "Щонайменше 6 символів")]
    [InlineData(37, "Пароль задовгий: до 72 латинських або 36 українських літер")]
    public async Task Password_length_is_limited_by_what_bcrypt_can_check(int length, string expected)
    {
        var response = await api.Admin.PostAsJsonAsync("/api/auth/change-password",
            new ChangePasswordRequest(ApiFixture.AdminPassword, new string('я', length)), Cancellation);
        var problem = await response.Content.ReadFromJsonAsync<ValidationProblemDetails>(Cancellation);

        Assert.Equal([expected], problem!.Errors["newPassword"]);
    }

    [Fact]
    public async Task Changing_the_password_ends_other_sessions()
    {
        await api.CreateManagerAsync("careful", "old-password");
        var current = await api.LoginAsync("careful", "old-password");
        var other = await api.LoginAsync("careful", "old-password");

        var response = await current.PostAsJsonAsync("/api/auth/change-password",
            new ChangePasswordRequest("old-password", "new-password"), Cancellation);
        var login = await response.Content.ReadFromJsonAsync<LoginResponse>(ApiFixture.Json, Cancellation);
        current.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", login!.Token);

        Assert.Equal(HttpStatusCode.OK, (await current.GetAsync("/api/orders", Cancellation)).StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, (await other.GetAsync("/api/orders", Cancellation)).StatusCode);
    }

    [Theory]
    [InlineData(0, "Admin")]
    [InlineData(1, "Manager")]
    public async Task Role_stored_as_a_number_becomes_the_same_role_as_text(int number, string expected)
    {
        var user = await api.CreateManagerAsync($"stored-as-{number}", "old-password");
        await using var scope = api.Services.CreateAsyncScope();
        var users = scope.ServiceProvider.GetRequiredService<MongoContext>().Users;
        await users.UpdateOneAsync(u => u.Id == user.Id, new BsonDocument("$set", new BsonDocument("role", number)), cancellationToken: Cancellation);

        await scope.ServiceProvider.GetRequiredService<DatabaseMigrations>().RunAsync();

        var stored = await users.Find(u => u.Id == user.Id).Project<BsonDocument>("{ role: 1 }").FirstAsync(Cancellation);
        Assert.Equal(expected, stored["role"].AsString);
    }

    [Fact]
    public async Task Admin_cannot_disable_themselves()
    {
        var admin = await api.Admin.GetFromJsonAsync<UserProfile>("/api/auth/profile", ApiFixture.Json, Cancellation);

        var response = await api.Admin.PatchAsJsonAsync($"/api/auth/users/{admin!.Id}", new { isActive = false }, Cancellation);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Theory]
    [InlineData("Олена", "o@test.ua", null, HttpStatusCode.NoContent)]
    [InlineData("Олена", null, "0501112233", HttpStatusCode.NoContent)]
    [InlineData("Олена", null, null, HttpStatusCode.BadRequest)]
    [InlineData("Олена", "not-an-email", null, HttpStatusCode.BadRequest)]
    [InlineData(" ", "o@test.ua", null, HttpStatusCode.BadRequest)]
    public async Task Contact_form_requires_a_name_and_a_way_to_reply(string name, string? email, string? phone, HttpStatusCode expected)
    {
        var response = await api.Visitor.PostAsJsonAsync("/api/messages",
            new CreateMessageRequest { Name = name, Email = email, Phone = phone, Message = "Вітаю" }, Cancellation);

        Assert.Equal(expected, response.StatusCode);
    }
}
