using System.ComponentModel.DataAnnotations;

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

    public List<OrderStep> OrderSteps { get; set; } = [];
    public List<QuestionAnswer> Questions { get; set; } = [];
}

public class OrderStep
{
    [StringLength(200)]
    public string Title { get; set; } = string.Empty;

    [StringLength(1000)]
    public string Description { get; set; } = string.Empty;
}

public class QuestionAnswer
{
    [StringLength(300)]
    public string Question { get; set; } = string.Empty;

    [StringLength(2000)]
    public string Answer { get; set; } = string.Empty;
}

public class AboutValue
{
    [StringLength(200)]
    public string Icon { get; set; } = string.Empty;

    [StringLength(200)]
    public string Title { get; set; } = string.Empty;

    [StringLength(1000)]
    public string Description { get; set; } = string.Empty;
}

public class AboutStat
{
    [StringLength(200)]
    public string Value { get; set; } = string.Empty;

    [StringLength(200)]
    public string Label { get; set; } = string.Empty;
}

public class DeliveryMethod
{
    [StringLength(200)]
    public string Icon { get; set; } = string.Empty;

    [StringLength(200)]
    public string Title { get; set; } = string.Empty;

    [StringLength(1000)]
    public string Description { get; set; } = string.Empty;

    [StringLength(1000)]
    public string Features { get; set; } = string.Empty;
}

public class DeliveryRate
{
    [StringLength(200)]
    public string Region { get; set; } = string.Empty;

    [StringLength(200)]
    public string Price { get; set; } = string.Empty;

    [StringLength(200)]
    public string Time { get; set; } = string.Empty;
}
