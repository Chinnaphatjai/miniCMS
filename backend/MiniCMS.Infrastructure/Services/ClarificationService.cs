using MiniCMS.Application.DTOs.Clarification;
using MiniCMS.Application.Interfaces;
using MiniCMS.Domain.Entities;

namespace MiniCMS.Infrastructure.Services;

public class ClarificationService : IClarificationService
{
    private readonly IClarificationRepository _clarificationRepo;
    private readonly IContestRepository _contestRepo;
    private readonly IProblemRepository _problemRepo;

    public ClarificationService(
        IClarificationRepository clarificationRepo,
        IContestRepository contestRepo,
        IProblemRepository problemRepo)
    {
        _clarificationRepo = clarificationRepo;
        _contestRepo = contestRepo;
        _problemRepo = problemRepo;
    }

    public async Task<ClarificationDto> AskAsync(Guid contestId, CreateClarificationRequest request, Guid userId)
    {
        var contest = await _contestRepo.GetByIdAsync(contestId)
            ?? throw new KeyNotFoundException($"Contest {contestId} not found.");

        if (request.ProblemId.HasValue)
        {
            var problem = await _problemRepo.GetByIdAsync(request.ProblemId.Value)
                ?? throw new KeyNotFoundException($"Problem {request.ProblemId.Value} not found.");
            if (problem.ContestId != contestId)
                throw new InvalidOperationException("Problem does not belong to this contest.");
        }

        var clarification = new Clarification
        {
            ContestId = contestId,
            ProblemId = request.ProblemId,
            UserId = userId,
            Question = request.Question,
            IsPublic = false
        };

        var created = await _clarificationRepo.CreateAsync(clarification);
        var reloaded = await _clarificationRepo.GetByIdAsync(created.Id);
        return MapToDto(reloaded ?? created);
    }

    public async Task<ClarificationDto> AnswerAsync(Guid id, AnswerClarificationRequest request, Guid userId)
    {
        var clarification = await _clarificationRepo.GetByIdAsync(id)
            ?? throw new KeyNotFoundException($"Clarification {id} not found.");

        clarification.Answer = request.Answer;
        clarification.AnsweredById = userId;
        clarification.IsPublic = request.IsPublic;
        clarification.AnsweredAt = DateTime.UtcNow;

        var updated = await _clarificationRepo.UpdateAsync(clarification);
        var reloaded = await _clarificationRepo.GetByIdAsync(updated.Id);
        return MapToDto(reloaded ?? updated);
    }

    public async Task<IEnumerable<ClarificationDto>> GetByContestIdAsync(Guid contestId, Guid? userId = null, string? role = null)
    {
        var clarifications = await _clarificationRepo.GetByContestIdAsync(contestId);
        
        bool isAdmin = role is "Admin" or "SuperAdmin" or "Teacher";
        if (!isAdmin)
        {
            // Students can only see:
            // 1. Their own clarifications (answered or unanswered)
            // 2. Public answered clarifications
            clarifications = clarifications.Where(c => 
                c.UserId == userId || (c.IsPublic && c.Answer != null));
        }

        return clarifications.Select(MapToDto);
    }

    private static ClarificationDto MapToDto(Clarification c) => new()
    {
        Id = c.Id,
        ContestId = c.ContestId,
        ProblemId = c.ProblemId,
        ProblemShortName = c.Problem?.ShortName,
        UserId = c.UserId,
        Username = c.User != null ? c.User.Username : string.Empty,
        Question = c.Question,
        Answer = c.Answer,
        AnsweredById = c.AnsweredById,
        AnsweredByName = c.AnsweredBy != null ? (c.AnsweredBy.DisplayName ?? c.AnsweredBy.Username) : null,
        IsPublic = c.IsPublic,
        CreatedAt = c.CreatedAt,
        AnsweredAt = c.AnsweredAt
    };
}
