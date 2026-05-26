using MiniCMS.Domain.Entities;

namespace MiniCMS.Application.Interfaces;

public interface ISubmissionRepository
{
    Task<Submission?> GetByIdAsync(Guid id);
    Task<IEnumerable<Submission>> GetByContestIdAsync(Guid contestId);
    Task<IEnumerable<Submission>> GetByUserIdAsync(Guid userId);
    Task<IEnumerable<Submission>> GetByProblemIdAsync(Guid problemId);
    Task<Submission> CreateAsync(Submission submission);
    Task<Submission> UpdateAsync(Submission submission);
}
