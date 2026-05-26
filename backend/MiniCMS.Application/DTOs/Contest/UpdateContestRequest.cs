using System.ComponentModel.DataAnnotations;

namespace MiniCMS.Application.DTOs.Contest;

public class UpdateContestRequest
{
    [MaxLength(200)]
    public string? Title { get; set; }

    public string? Description { get; set; }

    public string? ContestMode { get; set; }

    public string? Status { get; set; }

    public DateTime? StartTime { get; set; }

    public DateTime? EndTime { get; set; }

    public DateTime? FreezeTime { get; set; }

    public bool? IsPublic { get; set; }
}
