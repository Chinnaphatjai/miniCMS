namespace MiniCMS.Application.Interfaces
{
    public interface IJudgeQueue
    {
        Task EnqueueAsync(Guid submissionId);
        Task<Guid?> DequeueAsync(CancellationToken cancellationToken);
    }
}
