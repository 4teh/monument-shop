using Monument.Api.Models;

namespace Monument.Api.Tests;

public class PhoneNumberTests
{
    [Theory]
    [InlineData("+380 (50) 111-22-33", "380501112233")]
    [InlineData("0501112233", "380501112233")]
    [InlineData("501112233", "380501112233")]
    [InlineData("80501112233", "380501112233")]
    [InlineData("+48 501 112 233", "48501112233")]
    public void Different_ways_to_write_a_number_are_equal_but_other_countries_are_not(string phone, string expected) =>
        Assert.Equal(expected, PhoneNumber.Normalize(phone));
}
