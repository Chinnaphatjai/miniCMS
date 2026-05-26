namespace MiniCMS.Application.DTOs.Clarification;

public class ClarificationDto
{
    public Guid Id { get; set; }
    public Guid ContestId { get; set; }
    public Guid? ProblemId { get; set; }
    public string? ProblemShortName { get; set; }
    public Guid UserId { get; set; }
    public string Username { get; set; } = string.Empty;
    public string Question { get; set; } = string.Empty;
    public string? Answer { get; set; }
    public Guid? AnsweredById { get; set; }
    public string? AnsweredByName { get; set; }
    public bool IsPublic { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? AnsweredAt { get; set; }
}
