namespace MiniCMS.Domain.Entities;

public class Problem
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid ContestId { get; set; }
    public Contest Contest { get; set; } = null!;

    public string Title { get; set; } = string.Empty;
    public string ShortName { get; set; } = string.Empty; // e.g. "A", "B"
    public string? StatementHtml { get; set; }
    public string? StatementPdfPath { get; set; }
    public int TimeLimitMs { get; set; } = 1000;
    public int MemoryLimitKb { get; set; } = 262144; // 256MB
    public int MaxScore { get; set; } = 100;
    public int SortOrder { get; set; }
    
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    public ICollection<Testcase> Testcases { get; set; } = new List<Testcase>();
    public ICollection<Submission> Submissions { get; set; } = new List<Submission>();
}
