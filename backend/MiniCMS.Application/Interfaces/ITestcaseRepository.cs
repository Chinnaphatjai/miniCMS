using MiniCMS.Domain.Entities;

namespace MiniCMS.Application.Interfaces;

public interface ITestcaseRepository
{
    Task<Testcase?> GetByIdAsync(Guid id);
    Task<IEnumerable<Testcase>> GetByProblemIdAsync(Guid problemId);
    Task<Testcase> CreateAsync(Testcase testcase);
    Task DeleteAsync(Guid id);
}
