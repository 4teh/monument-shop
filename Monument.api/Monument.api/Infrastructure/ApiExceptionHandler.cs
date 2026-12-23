using Microsoft.AspNetCore.Diagnostics;
using Monument.Api.Models;

namespace Monument.Api.Infrastructure;

/// <summary>Turns <see cref="BusinessRuleException"/> into a 400; other exceptions become a generic 500.</summary>
public class ApiExceptionHandler(IProblemDetailsService problemDetails) : IExceptionHandler
{
    public async ValueTask<bool> TryHandleAsync(HttpContext context, Exception exception, CancellationToken cancellationToken)
    {
        if (exception is not BusinessRuleException)
            return false;

        context.Response.StatusCode = StatusCodes.Status400BadRequest;
        return await problemDetails.TryWriteAsync(new ProblemDetailsContext
        {
            HttpContext = context,
            ProblemDetails = { Status = StatusCodes.Status400BadRequest, Detail = exception.Message }
        });
    }
}
