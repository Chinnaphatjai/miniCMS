using System.ComponentModel.DataAnnotations;

namespace MiniCMS.Application.DTOs.Announcement;

public class CreateAnnouncementRequest
{
    [Required]
    [MaxLength(200)]
    public string Title { get; set; } = string.Empty;

    [Required]
    public string Content { get; set; } = string.Empty;
}
