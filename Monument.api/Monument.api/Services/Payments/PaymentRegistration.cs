using Monument.Api.Configuration;

namespace Monument.Api.Services.Payments;

public static class PaymentRegistration
{
    public static IServiceCollection AddPayments(this IServiceCollection services, IConfiguration configuration)
    {
        services.AddScoped<PaymentService>();

        // Read here and not from options: the provider decides which services exist.
        var provider = configuration.GetValue<PaymentProvider>("Payments:Provider");
        if (provider == PaymentProvider.Fake)
        {
            services.AddSingleton<FakePaymentGateway>();
            services.AddSingleton<IPaymentGateway>(provider => provider.GetRequiredService<FakePaymentGateway>());
            services.AddSingleton<FakeBank>();
            services.AddHostedService(provider => provider.GetRequiredService<FakeBank>());
        }

        return services;
    }
}
