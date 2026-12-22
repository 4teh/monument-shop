namespace Monument.Api.Tests;

public class HeaderTests(ApiFixture api)
{
    [Theory]
    [InlineData("/health")]
    [InlineData("/api/products")]
    [InlineData("/demo/classic.svg")]
    public async Task Responses_have_security_headers(string path)
    {
        var response = await api.Visitor.GetAsync(path, TestContext.Current.CancellationToken);

        response.EnsureSuccessStatusCode();
        Assert.Equal("nosniff", response.Headers.GetValues("X-Content-Type-Options").Single());
        Assert.Contains("default-src 'self'", response.Headers.GetValues("Content-Security-Policy").Single());
    }
}
