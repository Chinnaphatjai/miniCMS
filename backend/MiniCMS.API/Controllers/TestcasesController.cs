using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using MiniCMS.Application.DTOs.Testcase;
using MiniCMS.Application.Interfaces;

namespace MiniCMS.API.Controllers;

[ApiController]
[Route("api/problems/{problemId:guid}/testcases")]
[Authorize(Roles = "Admin,Teacher,SuperAdmin")]
[Produces("application/json")]
public class TestcasesController : ControllerBase
{
    private readonly IProblemService _problemService;

    public TestcasesController(IProblemService problemService)
    {
        _problemService = problemService;
    }

    /// <summary>Get all testcases for a problem</summary>
    [HttpGet]
    [ProducesResponseType(typeof(IEnumerable<TestcaseDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetTestcases(Guid problemId)
    {
        try
        {
            var testcases = await _problemService.GetTestcasesAsync(problemId);
            return Ok(testcases);
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(ex.Message);
        }
    }

    /// <summary>Add testcase to a problem (multipart/form-data)</summary>
    [HttpPost]
    [ProducesResponseType(typeof(TestcaseDto), StatusCodes.Status201Created)]
    public async Task<IActionResult> AddTestcase(
        Guid problemId,
        IFormFile input,
        IFormFile output,
        [FromForm] bool isSample,
        [FromForm] int sortOrder,
        [FromForm] int points)
    {
        if (input is null || input.Length == 0) return BadRequest("Input file is empty.");
        if (output is null || output.Length == 0) return BadRequest("Output file is empty.");

        var request = new AddTestcaseRequest
        {
            IsSample = isSample,
            SortOrder = sortOrder,
            Points = points
        };

        try
        {
            using (var inStream = input.OpenReadStream())
            using (var outStream = output.OpenReadStream())
            {
                var created = await _problemService.AddTestcaseAsync(problemId, request, inStream, outStream);
                return CreatedAtAction(nameof(GetTestcases), new { problemId }, created);
            }
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(ex.Message);
        }
    }

    /// <summary>Delete testcase from a problem</summary>
    [HttpDelete("{id:guid}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    public async Task<IActionResult> DeleteTestcase(Guid problemId, Guid id)
    {
        try
        {
            var testcases = await _problemService.GetTestcasesAsync(problemId);
            if (!testcases.Any(t => t.Id == id))
                return NotFound("Testcase not found for this problem.");

            await _problemService.DeleteTestcaseAsync(id);
            return NoContent();
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(ex.Message);
        }
    }
}
