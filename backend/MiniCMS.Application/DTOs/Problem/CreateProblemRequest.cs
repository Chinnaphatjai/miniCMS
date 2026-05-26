using System.ComponentModel.DataAnnotations;

namespace MiniCMS.Application.DTOs.Problem;

public class CreateProblemRequest
{
    [Required]
    [MaxLength(200)]
    public string Title { get; set; } = string.Empty;

    [Required]
    [MaxLength(10)]
    public string ShortName { get; set; } = string.Empty; // e.g. "A"

    public string? StatementHtml { get; set; }

    public int TimeLimitMs { get; set; } = 1000;

    public int MemoryLimitKb { get; set; } = 262144; // 256MB

    public int MaxScore { get; set; } = 100;

    public int SortOrder { get; set; }
}
