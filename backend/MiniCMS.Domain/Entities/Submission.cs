using MiniCMS.Domain.Enums;

namespace MiniCMS.Domain.Entities;

public class Submission
{
    public Guid Id { get; set; } = Guid.NewGuid();
    
    public Guid ContestId { get; set; }
    public Contest Contest { get; set; } = null!;

    public Guid ProblemId { get; set; }
    public Problem Problem { get; set; } = null!;

    public Guid UserId { get; set; }
    public User User { get; set; } = null!;

    public ProgrammingLanguage Language { get; set; }
    public string SourceCode { get; set; } = string.Empty;
    public SubmissionVerdict Verdict { get; set; } = SubmissionVerdict.Pending;
    public int Score { get; set; }
    public int? ExecutionTimeMs { get; set; }
    public int? MemoryUsedKb { get; set; }
    public string? CompilerOutput { get; set; }
    
    public DateTime SubmittedAt { get; set; } = DateTime.UtcNow;
    public DateTime? JudgedAt { get; set; }
}
