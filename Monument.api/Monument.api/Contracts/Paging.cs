using System.ComponentModel.DataAnnotations;

namespace Monument.Api.Contracts;

public class PageQuery
{
    [Range(1, 100_000)]
    public int Page { get; set; } = 1;

    [Range(1, 100)]
    public int PageSize { get; set; } = 20;
}

public record PagedResponse<T>(List<T> Items, int Page, int PageSize, long TotalItems)
{
    public int TotalPages => (int)Math.Ceiling(TotalItems / (double)PageSize);
}
