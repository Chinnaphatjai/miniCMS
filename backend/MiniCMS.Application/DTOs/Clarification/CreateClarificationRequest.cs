using System.ComponentModel.DataAnnotations;

namespace MiniCMS.Application.DTOs.Clarification;

public class CreateClarificationRequest
{
    public Guid? ProblemId { get; set; }

    [Required]
    public string Question { get; set; } = string.Empty;
}
