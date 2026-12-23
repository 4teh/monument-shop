namespace Monument.Api.Services.Accounts;

/// <summary>Stands in for a real service: sends nothing, and <see cref="AccountService"/> gives the code to the site.</summary>
public class FakeSmsGateway : ISmsGateway
{
    public Task SendAsync(string phone, string text, CancellationToken cancellationToken) => Task.CompletedTask;
}
