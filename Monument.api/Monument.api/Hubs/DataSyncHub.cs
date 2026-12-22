using Microsoft.AspNetCore.SignalR;

namespace Monument.api.Hubs
{
    public class DataSyncHub : Hub
    {
        // Події надсилають лише контролери через IHubContext.
        // Хаб анонімний, тому методів для виклику клієнтами тут навмисно немає.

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
