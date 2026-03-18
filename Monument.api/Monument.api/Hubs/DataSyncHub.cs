using Microsoft.AspNetCore.SignalR;

namespace Monument.api.Hubs
{
    public class DataSyncHub : Hub
    {
        // Методи для сповіщення клієнтів про зміни даних
        public async Task NotifyCategoryChanged(string categoryId, string action)
        {
            await Clients.Others.SendAsync("CategoryChanged", categoryId, action);
        }

        public async Task NotifyMaterialChanged(string materialId, string action)
        {
            await Clients.Others.SendAsync("MaterialChanged", materialId, action);
        }

        public async Task NotifyProductChanged(string productId, string action)
        {
            await Clients.Others.SendAsync("ProductChanged", productId, action);
        }

        public async Task NotifyOrderChanged(string orderId, string action)
        {
            await Clients.Others.SendAsync("OrderChanged", orderId, action);
        }

        public async Task NotifySettingsChanged()
        {
            await Clients.Others.SendAsync("SettingsChanged");
        }

        public override async Task OnConnectedAsync()
        {
            await base.OnConnectedAsync();
            Console.WriteLine($"Client connected: {Context.ConnectionId}");
        }

        public override async Task OnDisconnectedAsync(Exception? exception)
        {
            await base.OnDisconnectedAsync(exception);
            Console.WriteLine($"Client disconnected: {Context.ConnectionId}");
        }
    }
}
