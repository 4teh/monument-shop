using MongoDB.Driver;
using Monument.Api.Contracts;

namespace Monument.Api.Services;

public static class PagingExtensions
{
    /// <summary>The query has to be sorted by something unique, otherwise pages can repeat or skip documents.</summary>
    public static async Task<PagedResponse<TResponse>> ToPageAsync<T, TResponse>(
        this IFindFluent<T, T> query, PageQuery page, Converter<T, TResponse> convert, CancellationToken cancellationToken)
    {
        var total = await query.CountDocumentsAsync(cancellationToken);
        var items = await query.Skip((page.Page - 1) * page.PageSize).Limit(page.PageSize).ToListAsync(cancellationToken);
        return new PagedResponse<TResponse>(items.ConvertAll(convert), page.Page, page.PageSize, total);
    }
}
