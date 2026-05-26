using MiniCMS.Domain.Enums;

namespace MiniCMS.Application.DTOs.Scoreboard
{
    public class ScoreboardDto
    {
        public Guid ContestId { get; set; }
        public ContestMode Mode { get; set; }
        public bool IsFrozen { get; set; }
        public DateTime LastUpdated { get; set; }
        public List<ScoreboardEntryDto> Entries { get; set; } = new();
    }

    public class ScoreboardEntryDto
    {
        public int Rank { get; set; }
        public Guid UserId { get; set; }
        public string Username { get; set; } = string.Empty;
        public string DisplayName { get; set; } = string.Empty;
        public int TotalScore { get; set; }
        public int PenaltyMinutes { get; set; }
        public List<ProblemResultDto> Problems { get; set; } = new();
    }

    public class ProblemResultDto
    {
        public Guid ProblemId { get; set; }
        public string ShortName { get; set; } = string.Empty;
        public int Score { get; set; }
        public int Attempts { get; set; }
        public bool IsAccepted { get; set; }
        public DateTime? AcceptedAt { get; set; }
        public int PenaltyMinutes { get; set; }
    }
}
