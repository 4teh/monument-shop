namespace Monument.Api.Infrastructure;

public static class ResponseHeaders
{
    // Inline styles: react-hot-toast adds a style element. Frames: the map on the contact pages.
    private const string ContentSecurityPolicy =
        "default-src 'self'; " +
        "style-src 'self' 'unsafe-inline'; " +
        "img-src 'self' https: data: blob:; " +
        "frame-src https://maps.google.com https://www.google.com; " +
        "object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'";

    public static void UseSecurityHeaders(this WebApplication app) => app.Use((context, next) =>
    {
        var headers = context.Response.Headers;
        headers.XContentTypeOptions = "nosniff";
        headers["Referrer-Policy"] = "strict-origin-when-cross-origin";

        // Swagger UI needs inline scripts and runs only in development.
        if (!app.Environment.IsDevelopment())
            headers.ContentSecurityPolicy = ContentSecurityPolicy;

        return next(context);
    });

    /// <summary>Vite puts a content hash in the names of files in /assets. Everything else is revalidated.</summary>
    public static readonly StaticFileOptions StaticFiles = new()
    {
        OnPrepareResponse = context => context.Context.Response.Headers.CacheControl =
            context.Context.Request.Path.StartsWithSegments("/assets")
                ? "public, max-age=31536000, immutable"
                : "no-cache"
    };
}
