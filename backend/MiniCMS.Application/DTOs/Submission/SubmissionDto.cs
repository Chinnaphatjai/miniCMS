namespace MiniCMS.Application.DTOs.Submission;

public class SubmissionDto
{
    public Guid Id { get; set; }
    public Guid ContestId { get; set; }
    public Guid ProblemId { get; set; }
    public string ProblemTitle { get; set; } = string.Empty;
    public string ProblemShortName { get; set; } = string.Empty;
    public Guid UserId { get; set; }
    public string Username { get; set; } = string.Empty;
    public string Language { get; set; } = string.Empty;
    public string SourceCode { get; set; } = string.Empty;
    public string Verdict { get; set; } = string.Empty;
    public int Score { get; set; }
    public int? ExecutionTimeMs { get; set; }
    public int? MemoryUsedKb { get; set; }
    public string? CompilerOutput { get; set; }
    public DateTime SubmittedAt { get; set; }
    public DateTime? JudgedAt { get; set; }
}
