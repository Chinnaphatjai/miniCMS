using MiniCMS.Application.DTOs.Scoreboard;

namespace MiniCMS.Application.Interfaces
{
    public interface IScoreboardService
    {
        Task<ScoreboardDto> GetScoreboardAsync(Guid contestId, bool showFrozen = false);
    }
}
