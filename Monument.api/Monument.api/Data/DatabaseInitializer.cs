namespace Monument.Api.Data;

/// <summary>
/// Prepares the database before the site opens. While the database is down, the site still serves pages
/// and this keeps trying: without the unique indexes orders could be duplicated.
/// </summary>
public class DatabaseInitializer(IServiceScopeFactory scopes, ILogger<DatabaseInitializer> logger) : BackgroundService
{
    private static readonly TimeSpan RetryDelay = TimeSpan.FromSeconds(10);

    public bool IsDone { get; private set; }

    public override async Task StartAsync(CancellationToken cancellationToken)
    {
        await TryInitializeAsync();
        await base.StartAsync(cancellationToken);
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        while (!IsDone)
        {
            await Task.Delay(RetryDelay, stoppingToken);
            await TryInitializeAsync();
        }
    }

    private async Task TryInitializeAsync()
    {
        try
        {
            await using var scope = scopes.CreateAsyncScope();
            await scope.ServiceProvider.GetRequiredService<DatabaseMigrations>().RunAsync();
            await scope.ServiceProvider.GetRequiredService<DatabaseSeeder>().SeedAsync();
            IsDone = true;
        }
        catch (Exception exception)
        {
            logger.LogError(exception, "Database initialization failed, next attempt in {Delay}", RetryDelay);
        }
    }
}
