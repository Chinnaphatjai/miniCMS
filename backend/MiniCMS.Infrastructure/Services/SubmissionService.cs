using MiniCMS.Application.DTOs.Submission;
using MiniCMS.Application.Interfaces;
using MiniCMS.Domain.Entities;
using MiniCMS.Domain.Enums;

namespace MiniCMS.Infrastructure.Services;

public class SubmissionService : ISubmissionService
{
    private readonly ISubmissionRepository _submissionRepo;
    private readonly IProblemRepository _problemRepo;
    private readonly IContestRepository _contestRepo;
    private readonly IJudgeQueue _judgeQueue;

    public SubmissionService(
        ISubmissionRepository submissionRepo,
        IProblemRepository problemRepo,
        IContestRepository contestRepo,
        IJudgeQueue judgeQueue)
    {
        _submissionRepo = submissionRepo;
        _problemRepo = problemRepo;
        _contestRepo = contestRepo;
        _judgeQueue = judgeQueue;
    }

    public async Task<SubmissionDto> SubmitAsync(Guid contestId, CreateSubmissionRequest request, Guid userId)
    {
        var contest = await _contestRepo.GetByIdAsync(contestId)
            ?? throw new KeyNotFoundException($"Contest {contestId} not found.");

        var problem = await _problemRepo.GetByIdAsync(request.ProblemId)
            ?? throw new KeyNotFoundException($"Problem {request.ProblemId} not found.");

        if (problem.ContestId != contestId)
            throw new InvalidOperationException("Problem does not belong to this contest.");

        // Check contest status (must be running, except for admins/teachers)
        // Wait, for students, contest must be running. Let's handle check in controller or service.
        // We'll let controller check the role, but basic check is here if needed.

        if (!Enum.TryParse<ProgrammingLanguage>(request.Language, true, out var lang))
            throw new ArgumentException($"Invalid programming language: {request.Language}");

        var submission = new Submission
        {
            ContestId = contestId,
            ProblemId = request.ProblemId,
            UserId = userId,
            Language = lang,
            SourceCode = request.SourceCode,
            Verdict = SubmissionVerdict.Pending,
            Score = 0
        };

        var created = await _submissionRepo.CreateAsync(submission);
        await _judgeQueue.EnqueueAsync(created.Id);
        var reloaded = await _submissionRepo.GetByIdAsync(created.Id);
        return MapToDto(reloaded ?? created);
    }

    public async Task<SubmissionDto?> GetByIdAsync(Guid id)
    {
        var submission = await _submissionRepo.GetByIdAsync(id);
        return submission is null ? null : MapToDto(submission);
    }

    public async Task<IEnumerable<SubmissionListDto>> GetByContestIdAsync(Guid contestId)
    {
        var submissions = await _submissionRepo.GetByContestIdAsync(contestId);
        return submissions.Select(MapToListDto);
    }

    public async Task<IEnumerable<SubmissionListDto>> GetByUserIdAsync(Guid userId)
    {
        var submissions = await _submissionRepo.GetByUserIdAsync(userId);
        return submissions.Select(MapToListDto);
    }

    public async Task<SubmissionDto> UpdateVerdictAsync(Guid id, string verdict, int score, int executionTimeMs, int memoryUsedKb, string? compilerOutput)
    {
        var submission = await _submissionRepo.GetByIdAsync(id)
            ?? throw new KeyNotFoundException($"Submission {id} not found.");

        if (!Enum.TryParse<SubmissionVerdict>(verdict, true, out var subVerdict))
            throw new ArgumentException($"Invalid verdict: {verdict}");

        submission.Verdict = subVerdict;
        submission.Score = score;
        submission.ExecutionTimeMs = executionTimeMs;
        submission.MemoryUsedKb = memoryUsedKb;
        submission.CompilerOutput = compilerOutput;
        submission.JudgedAt = DateTime.UtcNow;

        var updated = await _submissionRepo.UpdateAsync(submission);
        var reloaded = await _submissionRepo.GetByIdAsync(updated.Id);
        return MapToDto(reloaded ?? updated);
    }

    private static SubmissionDto MapToDto(Submission submission) => new()
    {
        Id = submission.Id,
        ContestId = submission.ContestId,
        ProblemId = submission.ProblemId,
        ProblemTitle = submission.Problem?.Title ?? string.Empty,
        ProblemShortName = submission.Problem?.ShortName ?? string.Empty,
        UserId = submission.UserId,
        Username = submission.User?.Username ?? string.Empty,
        Language = submission.Language.ToString(),
        SourceCode = submission.SourceCode,
        Verdict = submission.Verdict.ToString(),
        Score = submission.Score,
        ExecutionTimeMs = submission.ExecutionTimeMs,
        MemoryUsedKb = submission.MemoryUsedKb,
        CompilerOutput = submission.CompilerOutput,
        SubmittedAt = submission.SubmittedAt,
        JudgedAt = submission.JudgedAt
    };

    private static SubmissionListDto MapToListDto(Submission submission) => new()
    {
        Id = submission.Id,
        ContestId = submission.ContestId,
        ProblemId = submission.ProblemId,
        ProblemTitle = submission.Problem?.Title ?? string.Empty,
        ProblemShortName = submission.Problem?.ShortName ?? string.Empty,
        UserId = submission.UserId,
        Username = submission.User?.Username ?? string.Empty,
        Language = submission.Language.ToString(),
        Verdict = submission.Verdict.ToString(),
        Score = submission.Score,
        ExecutionTimeMs = submission.ExecutionTimeMs,
        MemoryUsedKb = submission.MemoryUsedKb,
        SubmittedAt = submission.SubmittedAt
    };
}
