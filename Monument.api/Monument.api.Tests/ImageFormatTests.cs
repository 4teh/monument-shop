using Monument.Api.Infrastructure;

namespace Monument.Api.Tests;

public class ImageFormatTests
{
    [Theory]
    [InlineData("FFD8FFE0", "image/jpeg")]
    [InlineData("89504E470D0A1A0A00", "image/png")]
    [InlineData("474946383961", "image/gif")]
    [InlineData("524946460000000057454250", "image/webp")]
    [InlineData("524946460000000057415645", null)]
    [InlineData("89504E47", null)]
    [InlineData("", null)]
    public void Detects_the_type_by_the_first_bytes(string hex, string? expected) =>
        Assert.Equal(expected, ImageFormat.Detect(Convert.FromHexString(hex)));
}
