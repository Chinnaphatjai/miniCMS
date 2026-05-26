using MiniCMS.Application.Interfaces;
using MiniCMS.Infrastructure.Repositories;
using MiniCMS.Infrastructure.Services;
using Microsoft.EntityFrameworkCore;
using MiniCMS.Infrastructure.Data;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Configuration;

namespace MiniCMS.Infrastructure.Extensions;

public static class InfrastructureServiceExtensions
{
    public static IServiceCollection AddInfrastructure(
        this IServiceCollection services,
        IConfiguration configuration)
    {
        // Database Selection (Postgres vs SQLite)
        var connectionString = configuration.GetConnectionString("DefaultConnection") ?? "Data Source=minicms.db";
        services.AddDbContext<AppDbContext>(options =>
        {
            if (connectionString.Contains("Host=") || connectionString.Contains("Server="))
            {
                options.UseNpgsql(connectionString);
            }
            else
            {
                options.UseSqlite(connectionString);
            }
        });

        // Repositories
        services.AddScoped<IUserRepository, UserRepository>();
        services.AddScoped<IRefreshTokenRepository, RefreshTokenRepository>();
        services.AddScoped<IContestRepository, ContestRepository>();
        services.AddScoped<IProblemRepository, ProblemRepository>();
        services.AddScoped<ITestcaseRepository, TestcaseRepository>();
        services.AddScoped<ISubmissionRepository, SubmissionRepository>();
        services.AddScoped<IAnnouncementRepository, AnnouncementRepository>();
        services.AddScoped<IClarificationRepository, ClarificationRepository>();

        // Services
        services.AddScoped<ITokenService, TokenService>();
        services.AddScoped<IAuthService, AuthService>();
        services.AddScoped<IUserService, UserService>();
        services.AddScoped<IContestService, ContestService>();
        services.AddScoped<IProblemService, ProblemService>();
        services.AddScoped<ISubmissionService, SubmissionService>();
        services.AddScoped<IAnnouncementService, AnnouncementService>();
        services.AddScoped<IClarificationService, ClarificationService>();
        services.AddScoped<IScoreboardService, ScoreboardService>();

        // Redis & Judge Sandbox
        services.AddSingleton<StackExchange.Redis.IConnectionMultiplexer>(sp =>
        {
            var connStr = configuration.GetConnectionString("Redis") ?? "localhost:6379";
            var options = StackExchange.Redis.ConfigurationOptions.Parse(connStr);
            options.AbortOnConnectFail = false; // Prevent crash when Redis is offline
            options.ConnectTimeout = 3000;
            return StackExchange.Redis.ConnectionMultiplexer.Connect(options);
        });
        services.AddSingleton<IJudgeQueue, MiniCMS.Infrastructure.Judge.JudgeQueue>();
        services.AddHostedService<MiniCMS.Infrastructure.Judge.JudgeWorkerService>();

        return services;
    }
}
