namespace Monument.Api.Models;

public static class PhoneNumber
{
    public const string Pattern = @"^\+?(?:[\s()\-]*[0-9]){9,15}[\s()\-]*$";
    public const string Example = "Наприклад, +380 50 111 22 33";

    /// <summary>
    /// Digits with the country code, so that "+380 50 111 22 33" and "0501112233" are the same number.
    /// A number of another country has to keep its code: its other digits can be equal to a Ukrainian number.
    /// </summary>
    public static string Normalize(string phone)
    {
        var digits = string.Concat(phone.Where(char.IsAsciiDigit));
        return digits switch
        {
            { Length: 9 } => $"380{digits}",
            { Length: 10 } when digits[0] == '0' => $"38{digits}",
            { Length: 11 } when digits.StartsWith("80") => $"3{digits}",
            _ => digits
        };
    }
}
