using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.Options;
using Monument.Api.Contracts;
using System.Net;
using System.Net.Http.Json;

namespace Monument.Api.Tests;

public class HostTests(ApiFixture api)
{
    private static CancellationToken Cancellation => TestContext.Current.CancellationToken;

    private WebApplicationFactory<Program> WithSetting(string key, string value) =>
        api.WithWebHostBuilder(builder => builder.UseSetting(key, value));

    [Fact]
    public async Task Public_forms_are_limited()
    {
        await using var host = WithSetting("RateLimits:PublicForms", "2");
        var client = host.CreateClient();
        var statuses = new List<HttpStatusCode>();

        for (var i = 0; i < 3; i++)
        {
            var response = await client.PostAsJsonAsync("/api/orders/track", new TrackOrderRequest("GS-0000000", "0501112233"), Cancellation);
            statuses.Add(response.StatusCode);
        }

        Assert.Equal([HttpStatusCode.NotFound, HttpStatusCode.NotFound, HttpStatusCode.TooManyRequests], statuses);
    }

    [Fact]
    public void Short_jwt_key_stops_the_start()
    {
        using var host = WithSetting("Jwt:SecretKey", "short");

        Assert.Throws<OptionsValidationException>(host.CreateClient);
    }

    [Fact]
    public async Task Without_a_database_the_site_is_alive_but_not_ready()
    {
        await using var host = WithSetting("MongoDb:ConnectionString", "mongodb://localhost:1/?serverSelectionTimeoutMS=200");
        var client = host.CreateClient();

        Assert.Equal(HttpStatusCode.OK, (await client.GetAsync("/health", Cancellation)).StatusCode);
        Assert.Equal(HttpStatusCode.ServiceUnavailable, (await client.GetAsync("/health/ready", Cancellation)).StatusCode);
        Assert.Equal(HttpStatusCode.OK, (await api.Visitor.GetAsync("/health/ready", Cancellation)).StatusCode);
    }
}
