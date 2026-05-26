using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using MiniCMS.Application.DTOs.Problem;
using MiniCMS.Application.Interfaces;

namespace MiniCMS.API.Controllers;

[ApiController]
[Route("api/contests/{contestId:guid}/problems")]
[Authorize]
[Produces("application/json")]
public class ProblemsController : ControllerBase
{
    private readonly IProblemService _problemService;
    private readonly IContestService _contestService;

    public ProblemsController(IProblemService problemService, IContestService contestService)
    {
        _problemService = problemService;
        _contestService = contestService;
    }

    /// <summary>Get all problems for a contest</summary>
    [HttpGet]
    [ProducesResponseType(typeof(IEnumerable<ProblemDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetByContest(Guid contestId)
    {
        // Access control: check contest status & user role
        var contest = await _contestService.GetByIdAsync(contestId);
        if (contest is null) return NotFound("Contest not found.");

        var role = GetCurrentUserRole();
        bool isAdmin = role is "Admin" or "SuperAdmin" or "Teacher";

        if (!isAdmin)
        {
            if (contest.Status == "Draft" || contest.Status == "Archived")
                return Forbid();

            // Students can only access active or running/finished contests
            if (contest.Status == "Active" && contest.StartTime > DateTime.UtcNow)
                return Forbid("Contest has not started yet.");
        }

        var problems = await _problemService.GetByContestIdAsync(contestId);
        return Ok(problems);
    }

    /// <summary>Get problem by ID</summary>
    [HttpGet("{id:guid}")]
    [ProducesResponseType(typeof(ProblemDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> GetById(Guid contestId, Guid id)
    {
        var contest = await _contestService.GetByIdAsync(contestId);
        if (contest is null) return NotFound("Contest not found.");

        var role = GetCurrentUserRole();
        bool isAdmin = role is "Admin" or "SuperAdmin" or "Teacher";

        if (!isAdmin)
        {
            if (contest.Status == "Draft" || contest.Status == "Archived")
                return Forbid();

            if (contest.Status == "Active" && contest.StartTime > DateTime.UtcNow)
                return Forbid("Contest has not started yet.");
        }

        var problem = await _problemService.GetByIdAsync(id);
        if (problem is null || problem.ContestId != contestId)
            return NotFound("Problem not found in this contest.");

        return Ok(problem);
    }

    /// <summary>Create problem — Admin/Teacher/SuperAdmin only</summary>
    [HttpPost]
    [Authorize(Roles = "Admin,Teacher,SuperAdmin")]
    [ProducesResponseType(typeof(ProblemDto), StatusCodes.Status201Created)]
    public async Task<IActionResult> Create(Guid contestId, [FromBody] CreateProblemRequest request)
    {
        if (!ModelState.IsValid) return BadRequest(ModelState);

        try
        {
            var created = await _problemService.CreateAsync(contestId, request);
            return CreatedAtAction(nameof(GetById), new { contestId, id = created.Id }, created);
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(ex.Message);
        }
    }

    /// <summary>Update problem — Admin/Teacher/SuperAdmin only</summary>
    [HttpPut("{id:guid}")]
    [Authorize(Roles = "Admin,Teacher,SuperAdmin")]
    [ProducesResponseType(typeof(ProblemDto), StatusCodes.Status200OK)]
    public async Task<IActionResult> Update(Guid contestId, Guid id, [FromBody] UpdateProblemRequest request)
    {
        if (!ModelState.IsValid) return BadRequest(ModelState);

        try
        {
            var problem = await _problemService.GetByIdAsync(id);
            if (problem is null || problem.ContestId != contestId)
                return NotFound("Problem not found in this contest.");

            var updated = await _problemService.UpdateAsync(id, request);
            return Ok(updated);
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(ex.Message);
        }
    }

    /// <summary>Delete problem — Admin/Teacher/SuperAdmin only</summary>
    [HttpDelete("{id:guid}")]
    [Authorize(Roles = "Admin,Teacher,SuperAdmin")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    public async Task<IActionResult> Delete(Guid contestId, Guid id)
    {
        try
        {
            var problem = await _problemService.GetByIdAsync(id);
            if (problem is null || problem.ContestId != contestId)
                return NotFound("Problem not found in this contest.");

            await _problemService.DeleteAsync(id);
            return NoContent();
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(ex.Message);
        }
    }

    /// <summary>Upload statement PDF — Admin/Teacher/SuperAdmin only</summary>
    [HttpPost("{id:guid}/pdf")]
    [Authorize(Roles = "Admin,Teacher,SuperAdmin")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    public async Task<IActionResult> UploadPdf(Guid contestId, Guid id, IFormFile file)
    {
        if (file is null || file.Length == 0) return BadRequest("File is empty.");
        if (Path.GetExtension(file.FileName).ToLower() != ".pdf") return BadRequest("Only PDF statements are allowed.");

        try
        {
            var problem = await _problemService.GetByIdAsync(id);
            if (problem is null || problem.ContestId != contestId)
                return NotFound("Problem not found in this contest.");

            using (var stream = file.OpenReadStream())
            {
                await _problemService.SaveStatementPdfAsync(id, stream, file.FileName);
            }

            return Ok(new { message = "PDF Statement uploaded successfully." });
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(ex.Message);
        }
    }

    /// <summary>Download statement PDF</summary>
    [HttpGet("{id:guid}/pdf")]
    [AllowAnonymous]
    public async Task<IActionResult> DownloadPdf(Guid contestId, Guid id)
    {
        try
        {
            var path = await _problemService.GetStatementPdfPathAsync(id);
            if (path is null) return NotFound("Statement PDF not found.");

            var bytes = await System.IO.File.ReadAllBytesAsync(path);
            return File(bytes, "application/pdf", $"{id}.pdf");
        }
        catch (KeyNotFoundException)
        {
            return NotFound();
        }
    }

    // ── Helpers ──────────────────────────────────────────────────────────────

    private string GetCurrentUserRole()
        => User.FindFirstValue(ClaimTypes.Role) ?? string.Empty;
}
