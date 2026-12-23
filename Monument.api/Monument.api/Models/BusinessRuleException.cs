namespace Monument.Api.Models;

/// <summary>A broken business rule. The message is shown to the user.</summary>
public class BusinessRuleException(string message) : Exception(message);
