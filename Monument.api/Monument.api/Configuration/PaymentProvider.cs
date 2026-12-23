namespace Monument.Api.Configuration;

/// <summary>The value of Payments__Provider.</summary>
public enum PaymentProvider
{
    /// <summary>Customers cannot pay online.</summary>
    None,

    /// <summary>For demonstration: orders are marked as paid, but no money is charged.</summary>
    Fake
}
