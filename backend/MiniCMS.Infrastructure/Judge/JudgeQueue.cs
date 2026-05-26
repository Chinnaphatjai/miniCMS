using System.Collections.Concurrent;
using MiniCMS.Application.Interfaces;
using StackExchange.Redis;

namespace MiniCMS.Infrastructure.Judge
{
    public class JudgeQueue : IJudgeQueue
    {
        private readonly IConnectionMultiplexer _redis;
        private const string QueueKey = "minicms:judge_queue";
        private static readonly ConcurrentQueue<Guid> _localQueue = new();

        public JudgeQueue(IConnectionMultiplexer redis)
        {
            _redis = redis;
        }

        private bool IsRedisAvailable()
        {
            try
            {
                return _redis != null && _redis.IsConnected;
            }
            catch
            {
                return false;
            }
        }

        public async Task EnqueueAsync(Guid submissionId)
        {
            if (IsRedisAvailable())
            {
                try
                {
                    var db = _redis.GetDatabase();
                    await db.ListLeftPushAsync(QueueKey, submissionId.ToString());
                    return;
                }
                catch
                {
                    // Fallback to local queue on failure
                }
            }

            _localQueue.Enqueue(submissionId);
            await Task.CompletedTask;
        }

        public async Task<Guid?> DequeueAsync(CancellationToken cancellationToken)
        {
            while (!cancellationToken.IsCancellationRequested)
            {
                if (IsRedisAvailable())
                {
                    try
                    {
                        var db = _redis.GetDatabase();
                        var value = await db.ListRightPopAsync(QueueKey);
                        if (value.HasValue)
                        {
                            if (Guid.TryParse(value.ToString(), out var submissionId))
                            {
                                return submissionId;
                            }
                        }
                    }
                    catch
                    {
                        // Fallback to local queue on failure
                    }
                }

                if (_localQueue.TryDequeue(out var localId))
                {
                    return localId;
                }

                await Task.Delay(1000, cancellationToken);
            }

            return null;
        }
    }
}
