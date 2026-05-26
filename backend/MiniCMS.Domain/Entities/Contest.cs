using MiniCMS.Domain.Enums;

namespace MiniCMS.Domain.Entities;

public class Contest
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public ContestMode ContestMode { get; set; } = ContestMode.ICPC;
    public ContestStatus Status { get; set; } = ContestStatus.Draft;
    public DateTime StartTime { get; set; }
    public DateTime EndTime { get; set; }
    public DateTime? FreezeTime { get; set; }
    public bool IsPublic { get; set; } = true;
    
    public Guid CreatedById { get; set; }
    public User CreatedBy { get; set; } = null!;
    
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    public ICollection<Problem> Problems { get; set; } = new List<Problem>();
    public ICollection<Submission> Submissions { get; set; } = new List<Submission>();
    public ICollection<Announcement> Announcements { get; set; } = new List<Announcement>();
    public ICollection<Clarification> Clarifications { get; set; } = new List<Clarification>();
}
