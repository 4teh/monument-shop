using Monument.Api.Models;

namespace Monument.Api.Contracts;

public class ContactInfoRequest
{
    public string Phone { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Address { get; set; } = string.Empty;
    public string WorkingHoursWeekdays { get; set; } = string.Empty;
    public string WorkingHoursWeekend { get; set; } = string.Empty;
}

public class AboutInfoRequest
{
    public string AboutHistory { get; set; } = string.Empty;
    public List<AboutValue> AboutValues { get; set; } = [];
    public List<AboutStat> AboutStats { get; set; } = [];
}

public class DeliveryInfoRequest
{
    public List<DeliveryMethod> DeliveryMethods { get; set; } = [];
    public List<DeliveryRate> DeliveryRates { get; set; } = [];
    public string DeliveryNote { get; set; } = string.Empty;
}
