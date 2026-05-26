using Microsoft.AspNetCore.SignalR;
using MiniCMS.API.Hubs;
using MiniCMS.Application.Interfaces;

namespace MiniCMS.API.Services
{
    public class JudgeHubContext : IJudgeHubContext
    {
        private readonly IHubContext<JudgeHub> _hubContext;

        public JudgeHubContext(IHubContext<JudgeHub> hubContext)
        {
            _hubContext = hubContext;
        }

        public async Task NotifyVerdictUpdatedAsync(Guid contestId, Guid submissionId, string verdict, int score)
        {
            await _hubContext.Clients.Group($"Contest_{contestId}")
                .SendAsync("VerdictUpdated", submissionId.ToString(), verdict, score);
        }
    }
}
