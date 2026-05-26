namespace MiniCMS.Application.DTOs.Announcement;

public class AnnouncementDto
{
    public Guid Id { get; set; }
    public Guid ContestId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Content { get; set; } = string.Empty;
    public Guid CreatedById { get; set; }
    public string CreatorName { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
}
