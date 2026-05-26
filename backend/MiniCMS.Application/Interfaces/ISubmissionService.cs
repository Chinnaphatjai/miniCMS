using MiniCMS.Application.DTOs.Submission;

namespace MiniCMS.Application.Interfaces;

public interface ISubmissionService
{
    Task<SubmissionDto> SubmitAsync(Guid contestId, CreateSubmissionRequest request, Guid userId);
    Task<SubmissionDto?> GetByIdAsync(Guid id);
    Task<IEnumerable<SubmissionListDto>> GetByContestIdAsync(Guid contestId);
    Task<IEnumerable<SubmissionListDto>> GetByUserIdAsync(Guid userId);
    Task<SubmissionDto> UpdateVerdictAsync(Guid id, string verdict, int score, int executionTimeMs, int memoryUsedKb, string? compilerOutput);
}
