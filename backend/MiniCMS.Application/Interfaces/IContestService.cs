using MiniCMS.Application.DTOs.Contest;

namespace MiniCMS.Application.Interfaces;

public interface IContestService
{
    Task<ContestDto> CreateAsync(CreateContestRequest request, Guid userId);
    Task<ContestDto?> GetByIdAsync(Guid id);
    Task<IEnumerable<ContestListDto>> GetAllAsync(Guid? userId = null, string? role = null);
    Task<ContestDto> UpdateAsync(Guid id, UpdateContestRequest request);
    Task DeleteAsync(Guid id);
}
