using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MiniCMS.Application.DTOs.Submission;
using MiniCMS.Application.Interfaces;

namespace MiniCMS.API.Controllers;

[ApiController]
[Authorize]
[Produces("application/json")]
public class SubmissionsController : ControllerBase
{
    private readonly ISubmissionService _submissionService;
    private readonly IContestService _contestService;

    public SubmissionsController(ISubmissionService submissionService, IContestService contestService)
    {
        _submissionService = submissionService;
        _contestService = contestService;
    }

    /// <summary>Get submissions for a contest</summary>
    [HttpGet("api/contests/{contestId:guid}/submissions")]
    [ProducesResponseType(typeof(IEnumerable<SubmissionListDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetByContest(Guid contestId)
    {
        var contest = await _contestService.GetByIdAsync(contestId);
        if (contest is null) return NotFound("Contest not found.");

        var role = GetCurrentUserRole();
        var userId = GetCurrentUserId();
        bool isAdmin = role is "Admin" or "SuperAdmin" or "Teacher";

        var submissions = await _submissionService.GetByContestIdAsync(contestId);

        if (!isAdmin)
        {
            // If contest is Draft, students shouldn't see anything
            if (contest.Status == "Draft") return Forbid();

            // Students can only see their own submissions in the list (or all, depending on settings, but own is safer for default)
            submissions = submissions.Where(s => s.UserId == userId);
        }

        return Ok(submissions);
    }

    /// <summary>Get submission by ID (with source code) — Owner or Admin/Teacher only</summary>
    [HttpGet("api/submissions/{id:guid}")]
    [ProducesResponseType(typeof(SubmissionDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> GetById(Guid id)
    {
        var submission = await _submissionService.GetByIdAsync(id);
        if (submission is null) return NotFound("Submission not found.");

        var role = GetCurrentUserRole();
        var userId = GetCurrentUserId();
        bool isAdmin = role is "Admin" or "SuperAdmin" or "Teacher";
        bool isOwner = submission.UserId == userId;

        if (!isAdmin && !isOwner)
        {
            return Forbid("You are not allowed to view this submission.");
        }

        return Ok(submission);
    }

    /// <summary>Submit code for a problem — Students/Auth users</summary>
    [HttpPost("api/contests/{contestId:guid}/submissions")]
    [ProducesResponseType(typeof(SubmissionDto), StatusCodes.Status201Created)]
    public async Task<IActionResult> Submit(Guid contestId, [FromBody] CreateSubmissionRequest request)
    {
        if (!ModelState.IsValid) return BadRequest(ModelState);

        var contest = await _contestService.GetByIdAsync(contestId);
        if (contest is null) return NotFound("Contest not found.");

        var role = GetCurrentUserRole();
        bool isAdmin = role is "Admin" or "SuperAdmin" or "Teacher";

        if (!isAdmin)
        {
            // Student can only submit if contest is Running
            if (contest.Status != "Running")
            {
                return BadRequest("Submissions are only allowed when the contest is running.");
            }
        }

        var userId = GetCurrentUserId();
        try
        {
            var created = await _submissionService.SubmitAsync(contestId, request, userId);
            return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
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

    /// <summary>Trigger grading / update verdict (Internal/Judge API only) — For mock/development, Admin/Teacher can call this</summary>
    [HttpPut("api/submissions/{id:guid}/verdict")]
    [Authorize(Roles = "Admin,Teacher,SuperAdmin,JudgeWorker")]
    [ProducesResponseType(typeof(SubmissionDto), StatusCodes.Status200OK)]
    public async Task<IActionResult> UpdateVerdict(
        Guid id, 
        [FromBody] UpdateVerdictRequest request)
    {
        if (!ModelState.IsValid) return BadRequest(ModelState);

        try
        {
            var updated = await _submissionService.UpdateVerdictAsync(
                id, 
                request.Verdict, 
                request.Score, 
                request.ExecutionTimeMs, 
                request.MemoryUsedKb, 
                request.CompilerOutput);
            return Ok(updated);
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(ex.Message);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(ex.Message);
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

public class UpdateVerdictRequest
{
    public string Verdict { get; set; } = string.Empty;
    public int Score { get; set; }
    public int ExecutionTimeMs { get; set; }
    public int MemoryUsedKb { get; set; }
    public string? CompilerOutput { get; set; }
}
