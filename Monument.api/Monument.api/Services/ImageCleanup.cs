namespace Monument.Api.Services;

/// <summary>Once a day deletes images that were uploaded but never saved in a product or material.</summary>
public class ImageCleanup(IServiceScopeFactory scopes, ILogger<ImageCleanup> logger) : BackgroundService
{
    private static readonly TimeSpan Interval = TimeSpan.FromDays(1);

    // Long enough for a form that is still open.
    private static readonly TimeSpan MinAge = TimeSpan.FromDays(1);

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        // The first run is right after the start: a free host may never stay up for a whole day.
        using var timer = new PeriodicTimer(Interval);
        do
        {
            await CleanAsync(stoppingToken);
        }
        while (await timer.WaitForNextTickAsync(stoppingToken));
    }

    private async Task CleanAsync(CancellationToken stoppingToken)
    {
        try
        {
            await using var scope = scopes.CreateAsyncScope();
            var images = scope.ServiceProvider.GetRequiredService<ImageService>();
            var count = await images.DeleteAbandonedAsync(DateTime.UtcNow - MinAge, stoppingToken);
            if (count > 0)
                logger.LogInformation("Deleted {Count} abandoned images", count);
        }
        catch (Exception exception) when (!stoppingToken.IsCancellationRequested)
        {
            logger.LogError(exception, "Image cleanup failed, next attempt in {Interval}", Interval);
        }
    }
}
