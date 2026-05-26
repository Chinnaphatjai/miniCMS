using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MiniCMS.Application.DTOs.Clarification;
using MiniCMS.Application.Interfaces;

namespace MiniCMS.API.Controllers;

[ApiController]
[Authorize]
[Produces("application/json")]
public class ClarificationsController : ControllerBase
{
    private readonly IClarificationService _clarificationService;
    private readonly IContestService _contestService;

    public ClarificationsController(IClarificationService clarificationService, IContestService contestService)
    {
        _clarificationService = clarificationService;
        _contestService = contestService;
    }

    /// <summary>Get clarifications for a contest (automatically filtered for student vs admin/teacher)</summary>
    [HttpGet("api/contests/{contestId:guid}/clarifications")]
    [ProducesResponseType(typeof(IEnumerable<ClarificationDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetByContest(Guid contestId)
    {
        var contest = await _contestService.GetByIdAsync(contestId);
        if (contest is null) return NotFound("Contest not found.");

        var userId = GetCurrentUserId();
        var role = GetCurrentUserRole();

        var clarifications = await _clarificationService.GetByContestIdAsync(contestId, userId, role);
        return Ok(clarifications);
    }

    /// <summary>Ask a clarification question — Authenticated users</summary>
    [HttpPost("api/contests/{contestId:guid}/clarifications")]
    [ProducesResponseType(typeof(ClarificationDto), StatusCodes.Status201Created)]
    public async Task<IActionResult> Ask(Guid contestId, [FromBody] CreateClarificationRequest request)
    {
        if (!ModelState.IsValid) return BadRequest(ModelState);

        var contest = await _contestService.GetByIdAsync(contestId);
        if (contest is null) return NotFound("Contest not found.");

        // Check if student is allowed to ask (contest must be Running, except for admins/teachers)
        var role = GetCurrentUserRole();
        bool isAdmin = role is "Admin" or "SuperAdmin" or "Teacher";
        if (!isAdmin && contest.Status != "Running")
        {
            return BadRequest("Clarifications are only allowed during a running contest.");
        }

        var userId = GetCurrentUserId();
        try
        {
            var created = await _clarificationService.AskAsync(contestId, request, userId);
            return CreatedAtAction(nameof(GetByContest), new { contestId }, created);
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(ex.Message);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ex.Message);
        }
    }

    /// <summary>Answer/broadcast a clarification — Admin/Teacher/SuperAdmin only</summary>
    [HttpPut("api/clarifications/{id:guid}/answer")]
    [Authorize(Roles = "Admin,Teacher,SuperAdmin")]
    [ProducesResponseType(typeof(ClarificationDto), StatusCodes.Status200OK)]
    public async Task<IActionResult> Answer(Guid id, [FromBody] AnswerClarificationRequest request)
    {
        if (!ModelState.IsValid) return BadRequest(ModelState);

        try
        {
            var userId = GetCurrentUserId();
            var answered = await _clarificationService.AnswerAsync(id, request, userId);
            return Ok(answered);
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(ex.Message);
        }
    }

    // ── Helpers ──────────────────────────────────────────────────────────────

    private Guid GetCurrentUserId()
    {
        var claim = User.FindFirstValue("userId");
        return Guid.TryParse(claim, out var id) ? id : Guid.Empty;
    }

    private string GetCurrentUserRole()
        => User.FindFirstValue(ClaimTypes.Role) ?? string.Empty;
}
