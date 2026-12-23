namespace Monument.Api.Services.Accounts;

/// <summary>A service that sends text messages, such as TurboSMS.</summary>
public interface ISmsGateway
{
    /// <param name="phone">Digits with the country code.</param>
    Task SendAsync(string phone, string text, CancellationToken cancellationToken);
}
