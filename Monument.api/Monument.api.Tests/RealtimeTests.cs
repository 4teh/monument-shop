using Microsoft.AspNetCore.Http.Connections;
using Microsoft.AspNetCore.SignalR.Client;
using Monument.Api.Infrastructure;
using System.Net.Http.Json;

namespace Monument.Api.Tests;

public class RealtimeTests(ApiFixture api)
{
    private static CancellationToken Cancellation => TestContext.Current.CancellationToken;

    [Fact]
    public async Task Only_staff_is_told_about_messages()
    {
        await using var visitor = await ConnectAsync(token: null);
        await using var admin = await ConnectAsync(api.Admin.DefaultRequestHeaders.Authorization!.Parameter);
        var visitorEvents = new List<string>();
        var visitorGotCategories = new TaskCompletionSource();
        var adminGotMessages = new TaskCompletionSource();
        visitor.On(nameof(IDataSyncClient.MessagesChanged), () => visitorEvents.Add("messages"));
        visitor.On(nameof(IDataSyncClient.CategoriesChanged), () => visitorGotCategories.TrySetResult());
        admin.On(nameof(IDataSyncClient.MessagesChanged), () => adminGotMessages.TrySetResult());

        await api.Visitor.PostAsJsonAsync("/api/messages", new { name = "Олена", phone = "0501112233", message = "Вітаю" }, Cancellation);
        await adminGotMessages.Task.WaitAsync(TimeSpan.FromSeconds(10), Cancellation);

        // Events come in order, so after this one the event about the message would have come too.
        await api.CreateCategoryAsync();
        await visitorGotCategories.Task.WaitAsync(TimeSpan.FromSeconds(10), Cancellation);
        Assert.Empty(visitorEvents);
    }

    private async Task<HubConnection> ConnectAsync(string? token)
    {
        var connection = new HubConnectionBuilder()
            .WithUrl(new Uri(api.Server.BaseAddress, DataSyncHub.Path), options =>
            {
                options.Transports = HttpTransportType.LongPolling;
                options.HttpMessageHandlerFactory = _ => api.Server.CreateHandler();
                options.AccessTokenProvider = () => Task.FromResult(token);
            })
            .Build();
        await connection.StartAsync(Cancellation);
        return connection;
    }
}
