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

public class DataSyncHub : Hub<IDataSyncClient>;
