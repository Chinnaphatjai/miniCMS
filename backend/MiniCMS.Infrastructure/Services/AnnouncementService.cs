using MiniCMS.Application.DTOs.Announcement;
using MiniCMS.Application.Interfaces;
using MiniCMS.Domain.Entities;

namespace MiniCMS.Infrastructure.Services;

public class AnnouncementService : IAnnouncementService
{
    private readonly IAnnouncementRepository _announcementRepo;
    private readonly IContestRepository _contestRepo;

    public AnnouncementService(
        IAnnouncementRepository announcementRepo,
        IContestRepository contestRepo)
    {
        _announcementRepo = announcementRepo;
        _contestRepo = contestRepo;
    }

    public async Task<AnnouncementDto> CreateAsync(Guid contestId, CreateAnnouncementRequest request, Guid userId)
    {
        var contest = await _contestRepo.GetByIdAsync(contestId)
            ?? throw new KeyNotFoundException($"Contest {contestId} not found.");

        var announcement = new Announcement
        {
            ContestId = contestId,
            Title = request.Title,
            Content = request.Content,
            CreatedById = userId
        };

        var created = await _announcementRepo.CreateAsync(announcement);
        var reloaded = await _announcementRepo.GetByIdAsync(created.Id);
        return MapToDto(reloaded ?? created);
    }

    public async Task<IEnumerable<AnnouncementDto>> GetByContestIdAsync(Guid contestId)
    {
        var announcements = await _announcementRepo.GetByContestIdAsync(contestId);
        return announcements.Select(MapToDto);
    }

    public async Task DeleteAsync(Guid id)
    {
        var announcement = await _announcementRepo.GetByIdAsync(id)
            ?? throw new KeyNotFoundException($"Announcement {id} not found.");
        await _announcementRepo.DeleteAsync(id);
    }

    private static AnnouncementDto MapToDto(Announcement a) => new()
    {
        Id = a.Id,
        ContestId = a.ContestId,
        Title = a.Title,
        Content = a.Content,
        CreatedById = a.CreatedById,
        CreatorName = a.CreatedBy != null ? (a.CreatedBy.DisplayName ?? a.CreatedBy.Username) : string.Empty,
        CreatedAt = a.CreatedAt
    };
}
