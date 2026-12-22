using Microsoft.AspNetCore.Mvc;
using Monument.Api.Contracts;
using Monument.Api.Models;
using System.Net;
using System.Net.Http.Json;

namespace Monument.Api.Tests;

public class AccessTests(ApiFixture api)
{
    private static CancellationToken Cancellation => TestContext.Current.CancellationToken;

    public static TheoryData<string, string> StaffEndpoints => new()
    {
        { "GET", "orders" },
        { "GET", $"orders/{Guid.Empty}" },
        { "GET", "orders/statistics" },
        { "PATCH", $"orders/{Guid.Empty}" },
        { "DELETE", $"orders/{Guid.Empty}" },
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
    public async Task Manager_reads_orders_but_cannot_change_the_catalog()
    {
        await api.Admin.PostAsJsonAsync("/api/auth/users",
            new RegisterRequest("manager", "manager-password", UserRole.Manager), ApiFixture.Json, Cancellation);
        var manager = await api.LoginAsync("MANAGER", "manager-password");

        var orders = await manager.GetAsync("/api/orders", Cancellation);
        var category = await manager.PostAsJsonAsync("/api/categories", new { name = "Стели" }, Cancellation);

        Assert.Equal(HttpStatusCode.OK, orders.StatusCode);
        Assert.Equal(HttpStatusCode.Forbidden, category.StatusCode);
    }

    [Fact]
    public async Task Disabled_user_loses_access_at_once()
    {
        var created = await api.Admin.PostAsJsonAsync("/api/auth/users",
            new RegisterRequest("former-manager", "manager-password", UserRole.Manager), ApiFixture.Json, Cancellation);
        var user = await created.Content.ReadFromJsonAsync<UserProfile>(ApiFixture.Json, Cancellation);
        var manager = await api.LoginAsync("former-manager", "manager-password");
        var before = await manager.GetAsync("/api/orders", Cancellation);

        await api.Admin.PatchAsJsonAsync($"/api/auth/users/{user!.Id}", new { isActive = false }, Cancellation);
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

    [Fact]
    public async Task Password_length_error_states_both_limits()
    {
        var response = await api.Admin.PostAsJsonAsync("/api/auth/change-password",
            new ChangePasswordRequest(ApiFixture.AdminPassword, "123"), Cancellation);
        var problem = await response.Content.ReadFromJsonAsync<ValidationProblemDetails>(Cancellation);

        Assert.Equal(["Від 6 до 72 символів"], problem!.Errors["newPassword"]);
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
