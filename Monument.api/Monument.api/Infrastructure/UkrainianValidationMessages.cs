using Microsoft.AspNetCore.Mvc.ModelBinding.Metadata;
using System.ComponentModel.DataAnnotations;

namespace Monument.Api.Infrastructure;

/// <summary>Default messages of validation attributes. The site shows them next to the fields.</summary>
public class UkrainianValidationMessages : IValidationMetadataProvider
{
    public void CreateValidationMetadata(ValidationMetadataProviderContext context)
    {
        foreach (var attribute in context.ValidationMetadata.ValidatorMetadata.OfType<ValidationAttribute>())
        {
            // EmailAddress always has a message: its own default in English.
            if (attribute is EmailAddressAttribute || attribute.ErrorMessage == null)
                attribute.ErrorMessage = MessageFor(attribute);
        }
    }

    private static string MessageFor(ValidationAttribute attribute) => attribute switch
    {
        RequiredAttribute => "Заповніть це поле",
        StringLengthAttribute { MinimumLength: > 0 } => "Від {2} до {1} символів",
        StringLengthAttribute => "Не більше {1} символів",
        MaxLengthAttribute => "Не більше {1} елементів",
        RangeAttribute => "Значення має бути від {1} до {2}",
        EmailAddressAttribute => "Некоректний email",
        _ => "Некоректне значення"
    };
}
