namespace MiniCMS.Application.DTOs.Contest;

public class ContestDto
{
    public Guid Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string ContestMode { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public DateTime StartTime { get; set; }
    public DateTime EndTime { get; set; }
    public DateTime? FreezeTime { get; set; }
    public bool IsPublic { get; set; }
    public Guid CreatedById { get; set; }
    public string CreatorName { get; set; } = string.Empty;
    
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }

    public int ProblemCount { get; set; }
    public int SubmissionCount { get; set; }
}
