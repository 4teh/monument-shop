using Microsoft.AspNetCore.SignalR;

namespace Monument.Api.Infrastructure;

/// <summary>
/// Tells clients which data to reload. The hub is open to anonymous visitors,
/// so events carry no data and the hub has no methods for clients to call.
/// </summary>
public interface IDataSyncClient
{
    Task ProductsChanged();
    Task CategoriesChanged();
    Task MaterialsChanged();
    Task OrdersChanged();
    Task MessagesChanged();
    Task SettingsChanged();
}

public class DataSyncHub : Hub<IDataSyncClient>
{
    public const string Path = "/hubs/datasync";

    /// <summary>Signed-in users. Only they are told about orders and messages.</summary>
    public const string Staff = "staff";

    public override async Task OnConnectedAsync()
    {
        if (Context.User?.Identity?.IsAuthenticated == true)
            await Groups.AddToGroupAsync(Context.ConnectionId, Staff);
        await base.OnConnectedAsync();
    }
}
