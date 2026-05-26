using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using MiniCMS.Application.Interfaces;
using MiniCMS.Domain.Entities;
using MiniCMS.Domain.Enums;

namespace MiniCMS.Infrastructure.Judge
{
    public class JudgeWorkerService : BackgroundService
    {
        private readonly IServiceProvider _serviceProvider;
        private readonly IJudgeQueue _queue;
        private readonly DockerJudgeRunner _judgeRunner;
        private readonly IJudgeHubContext _hubContext;
        private readonly ILogger<JudgeWorkerService> _logger;

        public JudgeWorkerService(
            IServiceProvider serviceProvider,
            IJudgeQueue queue,
            IJudgeHubContext hubContext,
            ILogger<JudgeWorkerService> logger)
        {
            _serviceProvider = serviceProvider;
            _queue = queue;
            _hubContext = hubContext;
            _logger = logger;
            _judgeRunner = new DockerJudgeRunner();
        }

        protected override async Task ExecuteAsync(CancellationToken stoppingToken)
        {
            _logger.LogInformation("Judge background worker started.");

            while (!stoppingToken.IsCancellationRequested)
            {
                try
                {
                    var submissionId = await _queue.DequeueAsync(stoppingToken);
                    if (submissionId == null) continue;

                    _logger.LogInformation("Processing submission {SubmissionId}...", submissionId);
                    await JudgeSubmissionAsync(submissionId.Value);
                }
                catch (Exception ex)
                {
                    _logger.LogError(ex, "Error occurred while executing judge worker.");
                }
            }

            _logger.LogInformation("Judge background worker stopped.");
        }

        private async Task JudgeSubmissionAsync(Guid submissionId)
        {
            using var scope = _serviceProvider.CreateScope();
            var submissionRepo = scope.ServiceProvider.GetRequiredService<ISubmissionRepository>();
            var problemRepo = scope.ServiceProvider.GetRequiredService<IProblemRepository>();
            var contestRepo = scope.ServiceProvider.GetRequiredService<IContestRepository>();

            var submission = await submissionRepo.GetByIdAsync(submissionId);
            if (submission == null)
            {
                _logger.LogWarning("Submission {SubmissionId} not found in database.", submissionId);
                return;
            }

            var problem = await problemRepo.GetByIdAsync(submission.ProblemId);
            if (problem == null)
            {
                _logger.LogError("Problem {ProblemId} not found for submission {SubmissionId}.", submission.ProblemId, submissionId);
                return;
            }

            var contest = await contestRepo.GetByIdAsync(submission.ContestId);
            if (contest == null)
            {
                _logger.LogError("Contest {ContestId} not found for submission {SubmissionId}.", submission.ContestId, submissionId);
                return;
            }

            // 1. Compile source code
            _logger.LogInformation("Compiling submission {SubmissionId}...", submissionId);
            var (compiled, compilerOutput) = await _judgeRunner.CompileAsync(submissionId, submission.Language, submission.SourceCode);

            if (!compiled)
            {
                _logger.LogInformation("Compilation failed for submission {SubmissionId}.", submissionId);
                submission.Verdict = SubmissionVerdict.CompilationError;
                submission.CompilerOutput = compilerOutput;
                submission.JudgedAt = DateTime.UtcNow;
                submission.Score = 0;

                await submissionRepo.UpdateAsync(submission);
                await NotifyVerdictAsync(submission);
                _judgeRunner.Cleanup(submissionId);
                return;
            }

            // 2. Fetch testcases
            var testcases = problem.Testcases.OrderBy(t => t.SortOrder).ToList();
            if (testcases.Count == 0)
            {
                _logger.LogWarning("No testcases found for problem {ProblemId}.", problem.Id);
                submission.Verdict = SubmissionVerdict.Accepted;
                submission.JudgedAt = DateTime.UtcNow;
                submission.Score = problem.MaxScore;

                await submissionRepo.UpdateAsync(submission);
                await NotifyVerdictAsync(submission);
                _judgeRunner.Cleanup(submissionId);
                return;
            }

            // 3. Run testcases based on contest mode
            var finalVerdict = SubmissionVerdict.Accepted;
            var finalScore = 0;
            var maxTimeMs = 0;
            var maxMemKb = 0;
            var totalPoints = testcases.Sum(t => t.Points);
            var passedPoints = 0;

            _logger.LogInformation("Running {TestcasesCount} testcases for submission {SubmissionId}...", testcases.Count, submissionId);

            foreach (var tc in testcases)
            {
                var tcResult = await _judgeRunner.RunTestCaseAsync(
                    submissionId,
                    submission.Language,
                    tc.InputPath,
                    tc.OutputPath,
                    problem.TimeLimitMs,
                    problem.MemoryLimitKb
                );

                maxTimeMs = Math.Max(maxTimeMs, tcResult.ExecutionTimeMs);
                maxMemKb = Math.Max(maxMemKb, tcResult.MemoryUsedKb);

                if (tcResult.Verdict == SubmissionVerdict.Accepted)
                {
                    passedPoints += tc.Points;
                }
                else
                {
                    if (finalVerdict == SubmissionVerdict.Accepted)
                    {
                        finalVerdict = tcResult.Verdict; // Keep the first failing verdict
                    }

                    if (contest.ContestMode == ContestMode.ICPC)
                    {
                        // ICPC stops at first fail
                        break;
                    }
                }
            }

            // 4. Calculate Final Score
            if (contest.ContestMode == ContestMode.ICPC)
            {
                finalScore = finalVerdict == SubmissionVerdict.Accepted ? problem.MaxScore : 0;
            }
            else // IOI or School
            {
                if (totalPoints > 0)
                {
                    finalScore = (int)Math.Round((double)passedPoints / totalPoints * problem.MaxScore);
                }
                else
                {
                    finalScore = finalVerdict == SubmissionVerdict.Accepted ? problem.MaxScore : 0;
                }
            }

            submission.Verdict = finalVerdict;
            submission.Score = finalScore;
            submission.ExecutionTimeMs = maxTimeMs;
            submission.MemoryUsedKb = maxMemKb;
            submission.JudgedAt = DateTime.UtcNow;

            _logger.LogInformation("Submission {SubmissionId} judged: {Verdict}, Score: {Score}", submissionId, finalVerdict, finalScore);

            await submissionRepo.UpdateAsync(submission);
            await NotifyVerdictAsync(submission);

            // Cleanup container environment files
            _judgeRunner.Cleanup(submissionId);
        }

        private async Task NotifyVerdictAsync(Submission s)
        {
            try
            {
                await _hubContext.NotifyVerdictUpdatedAsync(s.ContestId, s.Id, s.Verdict.ToString(), s.Score);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to send SignalR verdict update for submission {SubmissionId}.", s.Id);
            }
        }
    }
}
