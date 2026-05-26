using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MiniCMS.Application.DTOs.Announcement;
using MiniCMS.Application.Interfaces;

namespace MiniCMS.API.Controllers;

[ApiController]
[Authorize]
[Produces("application/json")]
public class AnnouncementsController : ControllerBase
{
    private readonly IAnnouncementService _announcementService;
    private readonly IContestService _contestService;

    public AnnouncementsController(IAnnouncementService announcementService, IContestService contestService)
    {
        _announcementService = announcementService;
        _contestService = contestService;
    }

    /// <summary>Get all announcements for a contest</summary>
    [HttpGet("api/contests/{contestId:guid}/announcements")]
    [ProducesResponseType(typeof(IEnumerable<AnnouncementDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetByContest(Guid contestId)
    {
        var contest = await _contestService.GetByIdAsync(contestId);
        if (contest is null) return NotFound("Contest not found.");

        var role = GetCurrentUserRole();
        bool isAdmin = role is "Admin" or "SuperAdmin" or "Teacher";

        if (!isAdmin && contest.Status == "Draft")
        {
            return Forbid();
        }

        var announcements = await _announcementService.GetByContestIdAsync(contestId);
        return Ok(announcements);
    }

    /// <summary>Create an announcement — Admin/Teacher/SuperAdmin only</summary>
    [HttpPost("api/contests/{contestId:guid}/announcements")]
    [Authorize(Roles = "Admin,Teacher,SuperAdmin")]
    [ProducesResponseType(typeof(AnnouncementDto), StatusCodes.Status201Created)]
    public async Task<IActionResult> Create(Guid contestId, [FromBody] CreateAnnouncementRequest request)
    {
        if (!ModelState.IsValid) return BadRequest(ModelState);

        try
        {
            var userId = GetCurrentUserId();
            var created = await _announcementService.CreateAsync(contestId, request, userId);
            return CreatedAtAction(nameof(GetByContest), new { contestId }, created);
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(ex.Message);
        }
    }

    /// <summary>Delete an announcement — Admin/Teacher/SuperAdmin only</summary>
    [HttpDelete("api/announcements/{id:guid}")]
    [Authorize(Roles = "Admin,Teacher,SuperAdmin")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    public async Task<IActionResult> Delete(Guid id)
    {
        try
        {
            await _announcementService.DeleteAsync(id);
            return NoContent();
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
