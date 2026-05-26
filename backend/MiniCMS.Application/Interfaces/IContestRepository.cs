using MiniCMS.Domain.Entities;

namespace MiniCMS.Application.Interfaces;

public interface IContestRepository
{
    Task<Contest?> GetByIdAsync(Guid id);
    Task<IEnumerable<Contest>> GetAllAsync();
    Task<Contest> CreateAsync(Contest contest);
    Task<Contest> UpdateAsync(Contest contest);
    Task DeleteAsync(Guid id);
}
