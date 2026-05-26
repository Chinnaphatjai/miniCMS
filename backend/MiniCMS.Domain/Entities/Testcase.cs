namespace MiniCMS.Domain.Entities;

public class Testcase
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid ProblemId { get; set; }
    public Problem Problem { get; set; } = null!;

    public string InputPath { get; set; } = string.Empty;
    public string OutputPath { get; set; } = string.Empty;
    public bool IsSample { get; set; }
    public int SortOrder { get; set; }
    public int Points { get; set; }
    
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
