using Microsoft.AspNetCore.Mvc;
using Monument.Api.Models;
using Monument.Api.Services;

namespace Monument.Api.Infrastructure;

public static class OrderFiles
{
    public static List<ImageFile> ToImageFiles(this IEnumerable<IFormFile> files) =>
        files.Select(f => new ImageFile(f.FileName, f.Length, f.OpenReadStream())).ToList();

    /// <summary>A file of an order: never kept by shared caches, and it never changes behind its id.</summary>
    public static FileContentResult PrivateFile(this ControllerBase controller, ImageDocument file)
    {
        controller.Response.Headers.CacheControl = "private, max-age=86400, immutable";
        return controller.File(file.Data, file.ContentType);
    }
}
