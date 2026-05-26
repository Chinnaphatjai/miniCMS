using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MiniCMS.Application.DTOs.Contest;
using MiniCMS.Application.Interfaces;

namespace MiniCMS.API.Controllers;

[ApiController]
[Route("api/contests")]
[Produces("application/json")]
public class ContestsController : ControllerBase
{
    private readonly IContestService _contestService;

    public ContestsController(IContestService contestService)
    {
        _contestService = contestService;
    }

    /// <summary>Get all contests</summary>
    [HttpGet]
    [ProducesResponseType(typeof(IEnumerable<ContestListDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetAll()
    {
        Guid? userId = null;
        string? role = null;

        if (User.Identity?.IsAuthenticated == true)
        {
            userId = GetCurrentUserId();
            role = GetCurrentUserRole();
        }

        var contests = await _contestService.GetAllAsync(userId, role);
        return Ok(contests);
    }

    /// <summary>Get contest by ID</summary>
    [HttpGet("{id:guid}")]
    [ProducesResponseType(typeof(ContestDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> GetById(Guid id)
    {
        var contest = await _contestService.GetByIdAsync(id);
        if (contest is null) return NotFound();

        // Security check for draft contests
        if (contest.Status == "Draft")
        {
            var role = GetCurrentUserRole();
            if (role is not "Admin" and not "SuperAdmin" and not "Teacher")
            {
                return Forbid();
            }
        }

        return Ok(contest);
    }

    /// <summary>Create a contest — Admin/Teacher/SuperAdmin only</summary>
    [HttpPost]
    [Authorize(Roles = "Admin,Teacher,SuperAdmin")]
    [ProducesResponseType(typeof(ContestDto), StatusCodes.Status201Created)]
    public async Task<IActionResult> Create([FromBody] CreateContestRequest request)
    {
        if (!ModelState.IsValid) return BadRequest(ModelState);

        var userId = GetCurrentUserId();
        var created = await _contestService.CreateAsync(request, userId);
        return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
    }

    /// <summary>Update contest — Admin/Teacher/SuperAdmin only</summary>
    [HttpPut("{id:guid}")]
    [Authorize(Roles = "Admin,Teacher,SuperAdmin")]
    [ProducesResponseType(typeof(ContestDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateContestRequest request)
    {
        if (!ModelState.IsValid) return BadRequest(ModelState);

        try
        {
            var updated = await _contestService.UpdateAsync(id, request);
            return Ok(updated);
        }
        catch (KeyNotFoundException)
        {
            return NotFound();
        }
    }

    /// <summary>Delete contest — Admin/SuperAdmin only</summary>
    [HttpDelete("{id:guid}")]
    [Authorize(Roles = "Admin,SuperAdmin")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Delete(Guid id)
    {
        try
        {
            await _contestService.DeleteAsync(id);
            return NoContent();
        }
        catch (KeyNotFoundException)
        {
            return NotFound();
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
