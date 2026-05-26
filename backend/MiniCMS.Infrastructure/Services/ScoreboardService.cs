using Microsoft.EntityFrameworkCore;
using MiniCMS.Application.DTOs.Scoreboard;
using MiniCMS.Application.Interfaces;
using MiniCMS.Domain.Entities;
using MiniCMS.Domain.Enums;
using MiniCMS.Infrastructure.Data;

namespace MiniCMS.Infrastructure.Services
{
    public class ScoreboardService : IScoreboardService
    {
        private readonly AppDbContext _dbContext;

        public ScoreboardService(AppDbContext dbContext)
        {
            _dbContext = dbContext;
        }

        public async Task<ScoreboardDto> GetScoreboardAsync(Guid contestId, bool showFrozen = false)
        {
            var contest = await _dbContext.Contests
                .Include(c => c.Problems)
                .Include(c => c.Submissions)
                    .ThenInclude(s => s.User)
                .FirstOrDefaultAsync(c => c.Id == contestId)
                ?? throw new KeyNotFoundException($"Contest {contestId} not found.");

            var now = DateTime.UtcNow;
            var isFrozen = contest.FreezeTime.HasValue && now >= contest.FreezeTime.Value && now < contest.EndTime;
            var freezeLimit = contest.FreezeTime;

            var submissions = contest.Submissions.OrderBy(s => s.SubmittedAt).ToList();
            var problems = contest.Problems.OrderBy(p => p.SortOrder).ToList();

            // Group submissions by User
            var userSubmissions = submissions.GroupBy(s => s.UserId).ToList();

            var entries = new List<ScoreboardEntryDto>();

            foreach (var userGroup in userSubmissions)
            {
                var userId = userGroup.Key;
                var firstSub = userGroup.First();
                var user = firstSub.User;

                var entry = new ScoreboardEntryDto
                {
                    UserId = userId,
                    Username = user.Username,
                    DisplayName = user.DisplayName
                };

                var problemResults = new List<ProblemResultDto>();
                var totalScore = 0;
                var totalPenaltyMinutes = 0;
                var solvedCount = 0;

                // IOI tiebreaker tracker: latest submission that improved the score
                var latestScoreImprovementTime = contest.StartTime;
                // School tiebreaker tracker: latest submission time
                var latestSubmissionTime = contest.StartTime;

                foreach (var prob in problems)
                {
                    var probSubs = userGroup.Where(s => s.ProblemId == prob.Id).ToList();

                    var result = new ProblemResultDto
                    {
                        ProblemId = prob.Id,
                        ShortName = prob.ShortName
                    };

                    var attempts = 0;
                    var maxScore = 0;
                    var firstAcTime = (DateTime?)null;
                    var isAccepted = false;
                    var penalty = 0;
                    var lastScore = 0;

                    foreach (var sub in probSubs)
                    {
                        var isAfterFreeze = freezeLimit.HasValue && sub.SubmittedAt >= freezeLimit.Value && !showFrozen;

                        // Tiebreaker updates
                        if (sub.SubmittedAt > latestSubmissionTime)
                        {
                            latestSubmissionTime = sub.SubmittedAt;
                        }

                        if (contest.ContestMode == ContestMode.ICPC)
                        {
                            if (isAccepted) continue; // ICPC ignores submissions after AC

                            attempts++;
                            if (sub.Verdict == SubmissionVerdict.Accepted && !isAfterFreeze)
                            {
                                isAccepted = true;
                                firstAcTime = sub.SubmittedAt;
                                var minutes = (int)(sub.SubmittedAt - contest.StartTime).TotalMinutes;
                                penalty = minutes + (attempts - 1) * 20;
                                break;
                            }
                        }
                        else if (contest.ContestMode == ContestMode.IOI)
                        {
                            attempts++;
                            var subScore = sub.Verdict == SubmissionVerdict.Accepted ? prob.MaxScore : sub.Score;
                            if (isAfterFreeze) subScore = 0; // Hide late updates

                            if (subScore > maxScore)
                            {
                                maxScore = subScore;
                                if (sub.SubmittedAt > latestScoreImprovementTime)
                                {
                                    latestScoreImprovementTime = sub.SubmittedAt;
                                }
                            }

                            if (subScore == prob.MaxScore)
                            {
                                isAccepted = true;
                                firstAcTime = sub.SubmittedAt;
                            }
                        }
                        else if (contest.ContestMode == ContestMode.School)
                        {
                            attempts++;
                            var subScore = sub.Verdict == SubmissionVerdict.Accepted ? prob.MaxScore : sub.Score;
                            if (isAfterFreeze) subScore = 0; // Hide late updates

                            lastScore = subScore;
                            if (subScore == prob.MaxScore)
                            {
                                isAccepted = true;
                                firstAcTime = sub.SubmittedAt;
                            }
                        }
                    }

                    result.Attempts = attempts;
                    result.IsAccepted = isAccepted;
                    result.AcceptedAt = firstAcTime;

                    if (contest.ContestMode == ContestMode.ICPC)
                    {
                        result.Score = isAccepted ? prob.MaxScore : 0;
                        result.PenaltyMinutes = penalty;

                        if (isAccepted)
                        {
                            solvedCount++;
                            totalPenaltyMinutes += penalty;
                        }
                    }
                    else if (contest.ContestMode == ContestMode.IOI)
                    {
                        result.Score = maxScore;
                        totalScore += maxScore;
                    }
                    else if (contest.ContestMode == ContestMode.School)
                    {
                        result.Score = lastScore;
                        totalScore += lastScore;
                    }

                    problemResults.Add(result);
                }

                entry.Problems = problemResults;

                if (contest.ContestMode == ContestMode.ICPC)
                {
                    entry.TotalScore = solvedCount; // In ICPC, total score is the count of solved problems
                    entry.PenaltyMinutes = totalPenaltyMinutes;
                }
                else if (contest.ContestMode == ContestMode.IOI)
                {
                    entry.TotalScore = totalScore;
                    // Store latest improvement time as a penalty proxy for sorting
                    entry.PenaltyMinutes = (int)(latestScoreImprovementTime - contest.StartTime).TotalMinutes;
                }
                else if (contest.ContestMode == ContestMode.School)
                {
                    entry.TotalScore = totalScore;
                    // Store latest submission time as penalty proxy for sorting
                    entry.PenaltyMinutes = (int)(latestSubmissionTime - contest.StartTime).TotalMinutes;
                }

                entries.Add(entry);
            }

            // If a user hasn't made any submissions, they can be added if they are registered, 
            // but for a contest scoreboard, it is standard to only list active submitters or all.
            // Let's ensure active submitters are sorted.
            
            // Sort according to rules:
            if (contest.ContestMode == ContestMode.ICPC)
            {
                // ICPC: Solved problems DESC, then Penalty Minutes ASC
                entries = entries
                    .OrderByDescending(e => e.TotalScore)
                    .ThenBy(e => e.PenaltyMinutes)
                    .ThenBy(e => e.Username)
                    .ToList();
            }
            else // IOI / School
            {
                // Score DESC, then tiebreaker ASC
                entries = entries
                    .OrderByDescending(e => e.TotalScore)
                    .ThenBy(e => e.PenaltyMinutes)
                    .ThenBy(e => e.Username)
                    .ToList();
            }

            // Assign ranks (handling ties if they share same stats)
            var currentRank = 1;
            for (int i = 0; i < entries.Count; i++)
            {
                if (i > 0)
                {
                    var prev = entries[i - 1];
                    var curr = entries[i];
                    bool isTie = false;

                    if (contest.ContestMode == ContestMode.ICPC)
                    {
                        isTie = (curr.TotalScore == prev.TotalScore && curr.PenaltyMinutes == prev.PenaltyMinutes);
                    }
                    else
                    {
                        isTie = (curr.TotalScore == prev.TotalScore && curr.PenaltyMinutes == prev.PenaltyMinutes);
                    }

                    if (!isTie)
                    {
                        currentRank = i + 1;
                    }
                }
                entries[i].Rank = currentRank;
            }

            return new ScoreboardDto
            {
                ContestId = contest.Id,
                Mode = contest.ContestMode,
                IsFrozen = isFrozen,
                LastUpdated = DateTime.UtcNow,
                Entries = entries
            };
        }
    }
}
