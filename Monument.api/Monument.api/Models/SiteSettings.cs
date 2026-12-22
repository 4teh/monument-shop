namespace Monument.Api.Models;

public class SiteSettings
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public string Phone { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Address { get; set; } = string.Empty;
    public string WorkingHoursWeekdays { get; set; } = string.Empty;
    public string WorkingHoursWeekend { get; set; } = string.Empty;

    public string AboutHistory { get; set; } = string.Empty;
    public List<AboutValue> AboutValues { get; set; } = [];
    public List<AboutStat> AboutStats { get; set; } = [];

    public List<DeliveryMethod> DeliveryMethods { get; set; } = [];
    public List<DeliveryRate> DeliveryRates { get; set; } = [];
    public string DeliveryNote { get; set; } = string.Empty;
}

public class AboutValue
{
    public string Icon { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
}

public class AboutStat
{
    public string Value { get; set; } = string.Empty;
    public string Label { get; set; } = string.Empty;
}

public class DeliveryMethod
{
    public string Icon { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string Features { get; set; } = string.Empty;
}

public class DeliveryRate
{
    public string Region { get; set; } = string.Empty;
    public string Price { get; set; } = string.Empty;
    public string Time { get; set; } = string.Empty;
}
