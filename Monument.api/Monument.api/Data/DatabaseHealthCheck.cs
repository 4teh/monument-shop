using Microsoft.Extensions.Diagnostics.HealthChecks;

namespace Monument.Api.Data;

public class DatabaseHealthCheck(MongoContext db, DatabaseInitializer initializer) : IHealthCheck
{
    public async Task<HealthCheckResult> CheckHealthAsync(HealthCheckContext context, CancellationToken cancellationToken = default)
    {
        if (!initializer.IsDone)
            return HealthCheckResult.Unhealthy("The database is not initialized");

        await db.PingAsync(cancellationToken);
        return HealthCheckResult.Healthy();
    }
}
