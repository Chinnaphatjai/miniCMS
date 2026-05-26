using MiniCMS.Domain.Entities;

namespace MiniCMS.Application.Interfaces;

public interface IClarificationRepository
{
    Task<Clarification?> GetByIdAsync(Guid id);
    Task<IEnumerable<Clarification>> GetByContestIdAsync(Guid contestId);
    Task<IEnumerable<Clarification>> GetByUserIdAsync(Guid userId);
    Task<Clarification> CreateAsync(Clarification clarification);
    Task<Clarification> UpdateAsync(Clarification clarification);
}
