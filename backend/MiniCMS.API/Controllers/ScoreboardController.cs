using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MiniCMS.Application.DTOs.Scoreboard;
using MiniCMS.Application.Interfaces;

namespace MiniCMS.API.Controllers
{
    [ApiController]
    [Route("api/contests")]
    [Produces("application/json")]
    public class ScoreboardController : ControllerBase
    {
        private readonly IScoreboardService _scoreboardService;

        public ScoreboardController(IScoreboardService scoreboardService)
        {
            _scoreboardService = scoreboardService;
        }

        /// <summary>Get scoreboard for a contest (applies freeze if active)</summary>
        [HttpGet("{contestId:guid}/scoreboard")]
        [ProducesResponseType(typeof(ScoreboardDto), StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        public async Task<IActionResult> GetScoreboard(Guid contestId)
        {
            try
            {
                // By default, public/standard route respects the scoreboard freeze
                // unless the user is an Admin/Teacher/SuperAdmin, in which case we can auto-reveal,
                // but let's have it strictly hide unless they call the /frozen endpoint or have permissions.
                var role = GetCurrentUserRole();
                var showFrozen = role is "Admin" or "SuperAdmin" or "Teacher";

                var scoreboard = await _scoreboardService.GetScoreboardAsync(contestId, showFrozen);
                return Ok(scoreboard);
            }
            catch (KeyNotFoundException)
            {
                return NotFound();
            }
        }

        /// <summary>Get full scoreboard including frozen submissions — Admin/Teacher/SuperAdmin only</summary>
        [HttpGet("{contestId:guid}/scoreboard/frozen")]
        [Authorize(Roles = "Admin,Teacher,SuperAdmin")]
        [ProducesResponseType(typeof(ScoreboardDto), StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        public async Task<IActionResult> GetScoreboardFrozen(Guid contestId)
        {
            try
            {
                var scoreboard = await _scoreboardService.GetScoreboardAsync(contestId, showFrozen: true);
                return Ok(scoreboard);
            }
            catch (KeyNotFoundException)
            {
                return NotFound();
            }
        }

        private string GetCurrentUserRole()
            => User.FindFirstValue(ClaimTypes.Role) ?? string.Empty;
    }
}
