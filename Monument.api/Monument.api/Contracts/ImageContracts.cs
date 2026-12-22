namespace Monument.Api.Contracts;

public record UploadedImage(string Url, string FileName, long Size);

public record ImageUploadResult(List<UploadedImage> Images, List<string> Errors);
