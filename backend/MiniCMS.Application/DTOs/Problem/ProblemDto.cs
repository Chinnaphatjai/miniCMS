namespace MiniCMS.Application.DTOs.Problem;

public class ProblemDto
{
    public Guid Id { get; set; }
    public Guid ContestId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string ShortName { get; set; } = string.Empty;
    public string? StatementHtml { get; set; }
    public string? StatementPdfPath { get; set; }
    public int TimeLimitMs { get; set; }
    public int MemoryLimitKb { get; set; }
    public int MaxScore { get; set; }
    public int SortOrder { get; set; }
    public int TestcaseCount { get; set; }
    
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
}
