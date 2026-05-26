using MiniCMS.Domain.Entities;

namespace MiniCMS.Application.Interfaces;

public interface IAnnouncementRepository
{
    Task<Announcement?> GetByIdAsync(Guid id);
    Task<IEnumerable<Announcement>> GetByContestIdAsync(Guid contestId);
    Task<Announcement> CreateAsync(Announcement announcement);
    Task DeleteAsync(Guid id);
}
