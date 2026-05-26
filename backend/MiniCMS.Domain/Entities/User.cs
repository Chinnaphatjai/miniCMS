using MiniCMS.Domain.Enums;

namespace MiniCMS.Domain.Entities;

public class User
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string Username { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    public string? DisplayName { get; set; }
    public UserRole Role { get; set; } = UserRole.Student;
    public string? AvatarUrl { get; set; }
    public bool IsActive { get; set; } = true;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    public ICollection<RefreshToken> RefreshTokens { get; set; } = new List<RefreshToken>();
    public ICollection<Contest> ContestsCreated { get; set; } = new List<Contest>();
    public ICollection<Submission> Submissions { get; set; } = new List<Submission>();
    public ICollection<Announcement> AnnouncementsCreated { get; set; } = new List<Announcement>();
    public ICollection<Clarification> ClarificationsAsked { get; set; } = new List<Clarification>();
    public ICollection<Clarification> ClarificationsAnswered { get; set; } = new List<Clarification>();
}
