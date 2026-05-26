using System.ComponentModel.DataAnnotations;

namespace MiniCMS.Application.DTOs.Problem;

public class UpdateProblemRequest
{
    [MaxLength(200)]
    public string? Title { get; set; }

    [MaxLength(10)]
    public string? ShortName { get; set; }

    public string? StatementHtml { get; set; }

    public int? TimeLimitMs { get; set; }

    public int? MemoryLimitKb { get; set; }

    public int? MaxScore { get; set; }

    public int? SortOrder { get; set; }
}
