using MiniCMS.Application.DTOs.Problem;
using MiniCMS.Application.DTOs.Testcase;
using MiniCMS.Application.Interfaces;
using MiniCMS.Domain.Entities;

namespace MiniCMS.Infrastructure.Services;

public class ProblemService : IProblemService
{
    private readonly IProblemRepository _problemRepo;
    private readonly ITestcaseRepository _testcaseRepo;
    private readonly IContestRepository _contestRepo;
    private readonly string _uploadDir;

    public ProblemService(
        IProblemRepository problemRepo, 
        ITestcaseRepository testcaseRepo,
        IContestRepository contestRepo)
    {
        _problemRepo = problemRepo;
        _testcaseRepo = testcaseRepo;
        _contestRepo = contestRepo;
        
        // Define local uploads folder in root project directory
        _uploadDir = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "uploads");
        if (!Directory.Exists(_uploadDir))
        {
            Directory.CreateDirectory(_uploadDir);
        }
    }

    public async Task<ProblemDto> CreateAsync(Guid contestId, CreateProblemRequest request)
    {
        var contest = await _contestRepo.GetByIdAsync(contestId)
            ?? throw new KeyNotFoundException($"Contest {contestId} not found.");

        var problem = new Problem
        {
            ContestId = contestId,
            Title = request.Title,
            ShortName = request.ShortName,
            StatementHtml = request.StatementHtml,
            TimeLimitMs = request.TimeLimitMs,
            MemoryLimitKb = request.MemoryLimitKb,
            MaxScore = request.MaxScore,
            SortOrder = request.SortOrder
        };

        var created = await _problemRepo.CreateAsync(problem);
        return MapToDto(created);
    }

    public async Task<ProblemDto?> GetByIdAsync(Guid id)
    {
        var problem = await _problemRepo.GetByIdAsync(id);
        return problem is null ? null : MapToDto(problem);
    }

    public async Task<IEnumerable<ProblemDto>> GetByContestIdAsync(Guid contestId)
    {
        var problems = await _problemRepo.GetByContestIdAsync(contestId);
        return problems.Select(MapToDto);
    }

    public async Task<ProblemDto> UpdateAsync(Guid id, UpdateProblemRequest request)
    {
        var problem = await _problemRepo.GetByIdAsync(id)
            ?? throw new KeyNotFoundException($"Problem {id} not found.");

        if (request.Title is not null)
            problem.Title = request.Title;

        if (request.ShortName is not null)
            problem.ShortName = request.ShortName;

        if (request.StatementHtml is not null)
            problem.StatementHtml = request.StatementHtml;

        if (request.TimeLimitMs.HasValue)
            problem.TimeLimitMs = request.TimeLimitMs.Value;

        if (request.MemoryLimitKb.HasValue)
            problem.MemoryLimitKb = request.MemoryLimitKb.Value;

        if (request.MaxScore.HasValue)
            problem.MaxScore = request.MaxScore.Value;

        if (request.SortOrder.HasValue)
            problem.SortOrder = request.SortOrder.Value;

        var updated = await _problemRepo.UpdateAsync(problem);
        return MapToDto(updated);
    }

    public async Task DeleteAsync(Guid id)
    {
        var problem = await _problemRepo.GetByIdAsync(id)
            ?? throw new KeyNotFoundException($"Problem {id} not found.");
        
        // Delete local statement PDF if exists
        if (!string.IsNullOrEmpty(problem.StatementPdfPath))
        {
            var pdfPath = Path.Combine(_uploadDir, problem.StatementPdfPath);
            if (File.Exists(pdfPath))
            {
                File.Delete(pdfPath);
            }
        }

        // Delete testcase files
        foreach (var tc in problem.Testcases)
        {
            var inPath = Path.Combine(_uploadDir, tc.InputPath);
            var outPath = Path.Combine(_uploadDir, tc.OutputPath);
            if (File.Exists(inPath)) File.Delete(inPath);
            if (File.Exists(outPath)) File.Delete(outPath);
        }

        await _problemRepo.DeleteAsync(id);
    }

    public async Task SaveStatementPdfAsync(Guid id, Stream pdfStream, string fileName)
    {
        var problem = await _problemRepo.GetByIdAsync(id)
            ?? throw new KeyNotFoundException($"Problem {id} not found.");

        var statementsDir = Path.Combine(_uploadDir, "statements");
        if (!Directory.Exists(statementsDir))
        {
            Directory.CreateDirectory(statementsDir);
        }

        var relativePath = Path.Combine("statements", $"{id}.pdf");
        var absolutePath = Path.Combine(_uploadDir, relativePath);

        using (var fileStream = new FileStream(absolutePath, FileMode.Create, FileAccess.Write))
        {
            await pdfStream.CopyToAsync(fileStream);
        }

        problem.StatementPdfPath = relativePath.Replace('\\', '/');
        await _problemRepo.UpdateAsync(problem);
    }

    public async Task<string?> GetStatementPdfPathAsync(Guid id)
    {
        var problem = await _problemRepo.GetByIdAsync(id)
            ?? throw new KeyNotFoundException($"Problem {id} not found.");

        if (string.IsNullOrEmpty(problem.StatementPdfPath)) return null;

        var absolutePath = Path.Combine(_uploadDir, problem.StatementPdfPath);
        return File.Exists(absolutePath) ? absolutePath : null;
    }

    public async Task<IEnumerable<TestcaseDto>> GetTestcasesAsync(Guid problemId)
    {
        var testcases = await _testcaseRepo.GetByProblemIdAsync(problemId);
        return testcases.Select(MapToTestcaseDto);
    }

    public async Task<TestcaseDto> AddTestcaseAsync(Guid problemId, AddTestcaseRequest request, Stream inputStream, Stream outputStream)
    {
        var problem = await _problemRepo.GetByIdAsync(problemId)
            ?? throw new KeyNotFoundException($"Problem {problemId} not found.");

        var testcasesDir = Path.Combine(_uploadDir, "testcases");
        if (!Directory.Exists(testcasesDir))
        {
            Directory.CreateDirectory(testcasesDir);
        }

        var testcaseId = Guid.NewGuid();
        var relInPath = Path.Combine("testcases", $"{testcaseId}.in");
        var relOutPath = Path.Combine("testcases", $"{testcaseId}.out");

        var absInPath = Path.Combine(_uploadDir, relInPath);
        var absOutPath = Path.Combine(_uploadDir, relOutPath);

        using (var inFs = new FileStream(absInPath, FileMode.Create, FileAccess.Write))
        {
            await inputStream.CopyToAsync(inFs);
        }

        using (var outFs = new FileStream(absOutPath, FileMode.Create, FileAccess.Write))
        {
            await outputStream.CopyToAsync(outFs);
        }

        var testcase = new Testcase
        {
            Id = testcaseId,
            ProblemId = problemId,
            InputPath = relInPath.Replace('\\', '/'),
            OutputPath = relOutPath.Replace('\\', '/'),
            IsSample = request.IsSample,
            SortOrder = request.SortOrder,
            Points = request.Points
        };

        var created = await _testcaseRepo.CreateAsync(testcase);
        return MapToTestcaseDto(created);
    }

    public async Task DeleteTestcaseAsync(Guid testcaseId)
    {
        var testcase = await _testcaseRepo.GetByIdAsync(testcaseId)
            ?? throw new KeyNotFoundException($"Testcase {testcaseId} not found.");

        var absInPath = Path.Combine(_uploadDir, testcase.InputPath);
        var absOutPath = Path.Combine(_uploadDir, testcase.OutputPath);

        if (File.Exists(absInPath)) File.Delete(absInPath);
        if (File.Exists(absOutPath)) File.Delete(absOutPath);

        await _testcaseRepo.DeleteAsync(testcaseId);
    }

    private static ProblemDto MapToDto(Problem problem) => new()
    {
        Id = problem.Id,
        ContestId = problem.ContestId,
        Title = problem.Title,
        ShortName = problem.ShortName,
        StatementHtml = problem.StatementHtml,
        StatementPdfPath = problem.StatementPdfPath,
        TimeLimitMs = problem.TimeLimitMs,
        MemoryLimitKb = problem.MemoryLimitKb,
        MaxScore = problem.MaxScore,
        SortOrder = problem.SortOrder,
        TestcaseCount = problem.Testcases?.Count ?? 0,
        CreatedAt = problem.CreatedAt,
        UpdatedAt = problem.UpdatedAt
    };

    private static TestcaseDto MapToTestcaseDto(Testcase t) => new()
    {
        Id = t.Id,
        ProblemId = t.ProblemId,
        InputPath = t.InputPath,
        OutputPath = t.OutputPath,
        IsSample = t.IsSample,
        SortOrder = t.SortOrder,
        Points = t.Points,
        CreatedAt = t.CreatedAt
    };
}
