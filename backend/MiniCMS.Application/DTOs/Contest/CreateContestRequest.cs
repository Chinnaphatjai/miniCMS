using System.ComponentModel.DataAnnotations;

namespace MiniCMS.Application.DTOs.Contest;

public class CreateContestRequest
{
    [Required]
    [MaxLength(200)]
    public string Title { get; set; } = string.Empty;

    public string? Description { get; set; }

    [Required]
    public string ContestMode { get; set; } = "ICPC"; // ICPC, IOI, School

    public string Status { get; set; } = "Draft"; // Draft, Active, etc.

    [Required]
    public DateTime StartTime { get; set; }

    [Required]
    public DateTime EndTime { get; set; }

    public DateTime? FreezeTime { get; set; }

    public bool IsPublic { get; set; } = true;
}
