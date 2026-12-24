using Microsoft.Extensions.Options;
using MongoDB.Driver;
using Monument.Api.Configuration;
using Monument.Api.Contracts;
using Monument.Api.Data;
using Monument.Api.Models;
using System.Security.Cryptography;
using System.Text;

namespace Monument.Api.Services.Accounts;

/// <summary>
/// Customers sign in with a code sent to their phone, there is nothing to register or to forget.
/// Without a gateway accounts are turned off.
/// </summary>
public class AccountService(MongoContext db, JwtTokenService tokens, IOptions<JwtSettings> jwt, ISmsGateway? sms = null)
{
    private const int CodeLength = 6;
    private const int MaxAttempts = 5;
    private const int MaxCodesPerDay = 10;
    private static readonly TimeSpan CodeLifetime = TimeSpan.FromMinutes(5);
    private static readonly TimeSpan ResendDelay = TimeSpan.FromMinutes(1);

    /// <summary>
    /// The answer is the same for a phone without orders: it must not tell who is a customer.
    /// Such a phone gets no message, so nobody can spend money on messages to strangers.
    /// </summary>
    public async Task<PhoneCodeResponse> SendCodeAsync(string phone, CancellationToken cancellationToken)
    {
        if (sms == null)
            throw new BusinessRuleException("Вхід до кабінету зараз недоступний. Зателефонуйте нам, щоб дізнатися про замовлення");

        var key = PhoneNumber.Normalize(phone);
        var code = RandomNumberGenerator.GetString("0123456789", CodeLength);
        var now = DateTime.UtcNow;
        var lastAllowed = now - ResendDelay;

        try
        {
            // The limits are a part of the filter. When they do not let the code through,
            // the upsert tries to insert a second document for the phone and fails.
            await db.PhoneCodes.UpdateOneAsync(
                c => c.Phone == key && c.SentAt <= lastAllowed && c.SentCount < MaxCodesPerDay,
                Builders<PhoneCode>.Update
                    .Set(c => c.CodeHash, Hash(key, code))
                    .Set(c => c.SentAt, now)
                    .Set(c => c.ExpiresAt, now + CodeLifetime)
                    .Set(c => c.AttemptsLeft, MaxAttempts)
                    .Inc(c => c.SentCount, 1)
                    .SetOnInsert(c => c.DeleteAt, now.AddDays(1)),
                new UpdateOptions { IsUpsert = true },
                cancellationToken);
        }
        catch (MongoWriteException ex) when (ex.WriteError.Category == ServerErrorCategory.DuplicateKey)
        {
            var sent = await db.PhoneCodes.Find(c => c.Phone == key).FirstOrDefaultAsync(cancellationToken);
            throw new BusinessRuleException(sent?.SentCount >= MaxCodesPerDay
                ? "Забагато кодів за добу. Спробуйте завтра або зателефонуйте нам"
                : "Код щойно надіслано. Новий можна отримати за хвилину");
        }

        if (await db.Orders.Find(o => o.CustomerPhoneKey == key).AnyAsync(cancellationToken))
            await sms.SendAsync(key, $"Граніт-Сервіс: код для входу {code}", cancellationToken);
        return new PhoneCodeResponse(DemoCode: sms is FakeSmsGateway ? code : null);
    }

    /// <summary>Exchanges the code for a token. A code works once.</summary>
    public async Task<CustomerLoginResponse> LoginAsync(string phone, string code)
    {
        var key = PhoneNumber.Normalize(phone);
        var now = DateTime.UtcNow;

        // An attempt is taken before the check, so guesses sent at the same time are all counted.
        var sent = await db.PhoneCodes.FindOneAndUpdateAsync(
            c => c.Phone == key && c.ExpiresAt > now && c.AttemptsLeft > 0,
            Builders<PhoneCode>.Update.Inc(c => c.AttemptsLeft, -1));
        if (sent == null)
            throw new BusinessRuleException("Код уже не діє. Отримайте новий");

        var hash = Hash(key, code.Trim());
        if (!CryptographicOperations.FixedTimeEquals(Encoding.UTF8.GetBytes(hash), Encoding.UTF8.GetBytes(sent.CodeHash)))
            throw new BusinessRuleException("Невірний код");

        // Clearing the hash lets only one of the requests with the right code through.
        var used = await db.PhoneCodes.UpdateOneAsync(
            c => c.Phone == key && c.CodeHash == hash,
            Builders<PhoneCode>.Update.Set(c => c.CodeHash, string.Empty).Set(c => c.AttemptsLeft, 0));
        if (used.ModifiedCount == 0)
            throw new BusinessRuleException("Код уже не діє. Отримайте новий");

        var account = await db.CustomerAccounts.FindOneAndUpdateAsync<CustomerAccount>(
            a => a.Phone == key,
            Builders<CustomerAccount>.Update.SetOnInsert(a => a.TokenVersion, 0),
            new() { IsUpsert = true, ReturnDocument = ReturnDocument.After });
        return new CustomerLoginResponse(tokens.GenerateCustomerToken(account));
    }

    /// <summary>Ends the sessions of the phone on every device.</summary>
    public Task LogoutAsync(string phone) =>
        db.CustomerAccounts.UpdateOneAsync(a => a.Phone == phone, Builders<CustomerAccount>.Update.Inc(a => a.TokenVersion, 1));

    public Task<bool> IsSessionActiveAsync(string phone, int? tokenVersion) =>
        db.CustomerAccounts.Find(a => a.Phone == phone && a.TokenVersion == tokenVersion).AnyAsync();

    // Keyed: a plain hash of six digits is guessed at once.
    private string Hash(string phone, string code) => Convert.ToHexString(
        HMACSHA256.HashData(Encoding.UTF8.GetBytes(jwt.Value.SecretKey), Encoding.UTF8.GetBytes($"phone-code:{phone}:{code}")));
}
