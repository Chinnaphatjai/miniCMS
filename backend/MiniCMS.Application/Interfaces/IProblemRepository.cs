using MiniCMS.Domain.Entities;

namespace MiniCMS.Application.Interfaces;

public interface IProblemRepository
{
    Task<Problem?> GetByIdAsync(Guid id);
    Task<IEnumerable<Problem>> GetByContestIdAsync(Guid contestId);
    Task<Problem> CreateAsync(Problem problem);
    Task<Problem> UpdateAsync(Problem problem);
    Task DeleteAsync(Guid id);
}
