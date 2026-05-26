using System.ComponentModel.DataAnnotations;

namespace MiniCMS.Application.DTOs.Clarification;

public class AnswerClarificationRequest
{
    [Required]
    public string Answer { get; set; } = string.Empty;

    public bool IsPublic { get; set; }
}
