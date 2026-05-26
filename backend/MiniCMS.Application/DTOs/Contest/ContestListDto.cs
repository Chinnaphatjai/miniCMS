namespace MiniCMS.Application.DTOs.Contest;

public class ContestListDto
{
    public Guid Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string ContestMode { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public DateTime StartTime { get; set; }
    public DateTime EndTime { get; set; }
    public bool IsPublic { get; set; }
    public int ProblemCount { get; set; }
    public int SubmissionCount { get; set; }
}
