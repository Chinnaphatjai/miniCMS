using MiniCMS.Application.DTOs.Contest;
using MiniCMS.Application.Interfaces;
using MiniCMS.Domain.Entities;
using MiniCMS.Domain.Enums;

namespace MiniCMS.Infrastructure.Services;

public class ContestService : IContestService
{
    private readonly IContestRepository _contestRepo;

    public ContestService(IContestRepository contestRepo)
    {
        _contestRepo = contestRepo;
    }

    public async Task<ContestDto> CreateAsync(CreateContestRequest request, Guid userId)
    {
        if (!Enum.TryParse<ContestMode>(request.ContestMode, true, out var mode))
            throw new ArgumentException($"Invalid contest mode: {request.ContestMode}");

        if (!Enum.TryParse<ContestStatus>(request.Status, true, out var status))
            status = ContestStatus.Draft;

        var contest = new Contest
        {
            Title = request.Title,
            Description = request.Description,
            ContestMode = mode,
            Status = status,
            StartTime = request.StartTime.ToUniversalTime(),
            EndTime = request.EndTime.ToUniversalTime(),
            FreezeTime = request.FreezeTime?.ToUniversalTime(),
            IsPublic = request.IsPublic,
            CreatedById = userId
        };

        var created = await _contestRepo.CreateAsync(contest);
        // Reload to get creator info
        var reloaded = await _contestRepo.GetByIdAsync(created.Id);
        return MapToDto(reloaded ?? created);
    }

    public async Task<ContestDto?> GetByIdAsync(Guid id)
    {
        var contest = await _contestRepo.GetByIdAsync(id);
        return contest is null ? null : MapToDto(contest);
    }

    public async Task<IEnumerable<ContestListDto>> GetAllAsync(Guid? userId = null, string? role = null)
    {
        var contests = await _contestRepo.GetAllAsync();
        
        // If not admin/teacher/superadmin, filter only active/running/finished public contests
        bool isAdmin = role is "Admin" or "SuperAdmin" or "Teacher";
        if (!isAdmin)
        {
            contests = contests.Where(c => c.IsPublic && c.Status != ContestStatus.Draft && c.Status != ContestStatus.Archived);
        }

        return contests.Select(MapToListDto);
    }

    public async Task<ContestDto> UpdateAsync(Guid id, UpdateContestRequest request)
    {
        var contest = await _contestRepo.GetByIdAsync(id)
            ?? throw new KeyNotFoundException($"Contest {id} not found.");

        if (request.Title is not null)
            contest.Title = request.Title;

        if (request.Description is not null)
            contest.Description = request.Description;

        if (request.ContestMode is not null && Enum.TryParse<ContestMode>(request.ContestMode, true, out var mode))
            contest.ContestMode = mode;

        if (request.Status is not null && Enum.TryParse<ContestStatus>(request.Status, true, out var status))
            contest.Status = status;

        if (request.StartTime.HasValue)
            contest.StartTime = request.StartTime.Value.ToUniversalTime();

        if (request.EndTime.HasValue)
            contest.EndTime = request.EndTime.Value.ToUniversalTime();

        if (request.FreezeTime.HasValue)
            contest.FreezeTime = request.FreezeTime.Value.ToUniversalTime();
        else if (request.FreezeTime == null && contest.FreezeTime != null)
            contest.FreezeTime = null;

        if (request.IsPublic.HasValue)
            contest.IsPublic = request.IsPublic.Value;

        var updated = await _contestRepo.UpdateAsync(contest);
        // Reload to get creator info
        var reloaded = await _contestRepo.GetByIdAsync(updated.Id);
        return MapToDto(reloaded ?? updated);
    }

    public async Task DeleteAsync(Guid id)
    {
        var contest = await _contestRepo.GetByIdAsync(id)
            ?? throw new KeyNotFoundException($"Contest {id} not found.");
        await _contestRepo.DeleteAsync(id);
    }

    private static ContestDto MapToDto(Contest contest) => new()
    {
        Id = contest.Id,
        Title = contest.Title,
        Description = contest.Description,
        ContestMode = contest.ContestMode.ToString(),
        Status = contest.Status.ToString(),
        StartTime = contest.StartTime,
        EndTime = contest.EndTime,
        FreezeTime = contest.FreezeTime,
        IsPublic = contest.IsPublic,
        CreatedById = contest.CreatedById,
        CreatorName = contest.CreatedBy != null ? (contest.CreatedBy.DisplayName ?? contest.CreatedBy.Username) : string.Empty,
        CreatedAt = contest.CreatedAt,
        UpdatedAt = contest.UpdatedAt,
        ProblemCount = contest.Problems?.Count ?? 0,
        SubmissionCount = contest.Submissions?.Count ?? 0
    };

    private static ContestListDto MapToListDto(Contest contest) => new()
    {
        Id = contest.Id,
        Title = contest.Title,
        ContestMode = contest.ContestMode.ToString(),
        Status = contest.Status.ToString(),
        StartTime = contest.StartTime,
        EndTime = contest.EndTime,
        IsPublic = contest.IsPublic,
        ProblemCount = contest.Problems?.Count ?? 0,
        SubmissionCount = contest.Submissions?.Count ?? 0
    };
}
