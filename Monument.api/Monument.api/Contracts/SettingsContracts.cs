using Monument.Api.Models;
using System.ComponentModel.DataAnnotations;

namespace Monument.Api.Contracts;

public class ContactInfoRequest
{
    [StringLength(50)]
    public string Phone { get; set; } = string.Empty;

    [StringLength(200)]
    public string Email { get; set; } = string.Empty;

    [StringLength(300)]
    public string Address { get; set; } = string.Empty;

    [StringLength(100)]
    public string WorkingHoursWeekdays { get; set; } = string.Empty;

    [StringLength(100)]
    public string WorkingHoursWeekend { get; set; } = string.Empty;
}

public class AboutInfoRequest
{
    [StringLength(10_000)]
    public string AboutHistory { get; set; } = string.Empty;

    [MaxLength(20)]
    public List<AboutValue> AboutValues { get; set; } = [];

    [MaxLength(20)]
    public List<AboutStat> AboutStats { get; set; } = [];
}

public class DeliveryInfoRequest
{
    [MaxLength(20)]
    public List<DeliveryMethod> DeliveryMethods { get; set; } = [];

    [MaxLength(50)]
    public List<DeliveryRate> DeliveryRates { get; set; } = [];

    [StringLength(1000)]
    public string DeliveryNote { get; set; } = string.Empty;
}
