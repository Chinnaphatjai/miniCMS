using MiniCMS.Application.DTOs.Announcement;

namespace MiniCMS.Application.Interfaces;

public interface IAnnouncementService
{
    Task<AnnouncementDto> CreateAsync(Guid contestId, CreateAnnouncementRequest request, Guid userId);
    Task<IEnumerable<AnnouncementDto>> GetByContestIdAsync(Guid contestId);
    Task DeleteAsync(Guid id);
}
