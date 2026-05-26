namespace MiniCMS.Domain.Entities;

public class Clarification
{
    public Guid Id { get; set; } = Guid.NewGuid();
    
    public Guid ContestId { get; set; }
    public Contest Contest { get; set; } = null!;

    public Guid? ProblemId { get; set; }
    public Problem? Problem { get; set; }

    public Guid UserId { get; set; }
    public User User { get; set; } = null!;

    public string Question { get; set; } = string.Empty;
    public string? Answer { get; set; }

    public Guid? AnsweredById { get; set; }
    public User? AnsweredBy { get; set; }

    public bool IsPublic { get; set; }
    
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? AnsweredAt { get; set; }
}
