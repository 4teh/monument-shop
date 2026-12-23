using Monument.Api.Configuration;

namespace Monument.Api.Services.Accounts;

public static class AccountRegistration
{
    public static IServiceCollection AddAccounts(this IServiceCollection services, IConfiguration configuration)
    {
        services.AddScoped<AccountService>();

        if (configuration.GetValue<SmsProvider>("Sms:Provider") == SmsProvider.Fake)
            services.AddSingleton<ISmsGateway, FakeSmsGateway>();

        return services;
    }
}
