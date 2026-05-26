using Microsoft.AspNetCore.SignalR;

namespace MiniCMS.API.Hubs
{
    public class JudgeHub : Hub
    {
        public async Task JoinContest(string contestId)
        {
            await Groups.AddToGroupAsync(Context.ConnectionId, $"Contest_{contestId}");
        }

        public async Task LeaveContest(string contestId)
        {
            await Groups.RemoveFromGroupAsync(Context.ConnectionId, $"Contest_{contestId}");
        }
    }
}
