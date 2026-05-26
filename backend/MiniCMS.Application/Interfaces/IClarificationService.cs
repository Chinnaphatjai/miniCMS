using MiniCMS.Application.DTOs.Clarification;

namespace MiniCMS.Application.Interfaces;

public interface IClarificationService
{
    Task<ClarificationDto> AskAsync(Guid contestId, CreateClarificationRequest request, Guid userId);
    Task<ClarificationDto> AnswerAsync(Guid id, AnswerClarificationRequest request, Guid userId);
    Task<IEnumerable<ClarificationDto>> GetByContestIdAsync(Guid contestId, Guid? userId = null, string? role = null);
}
