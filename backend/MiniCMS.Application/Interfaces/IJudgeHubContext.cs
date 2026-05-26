namespace MiniCMS.Application.Interfaces
{
    public interface IJudgeHubContext
    {
        Task NotifyVerdictUpdatedAsync(Guid contestId, Guid submissionId, string verdict, int score);
    }
}
