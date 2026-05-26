using System.ComponentModel.DataAnnotations;

namespace MiniCMS.Application.DTOs.Submission;

public class CreateSubmissionRequest
{
    [Required]
    public Guid ProblemId { get; set; }

    [Required]
    public string Language { get; set; } = string.Empty; // C, CPP, Python, Java, CSharp

    [Required]
    public string SourceCode { get; set; } = string.Empty;
}
