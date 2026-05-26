using Microsoft.EntityFrameworkCore;
using MiniCMS.Domain.Entities;
using MiniCMS.Domain.Enums;

namespace MiniCMS.Infrastructure.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<User> Users => Set<User>();
    public DbSet<RefreshToken> RefreshTokens => Set<RefreshToken>();
    public DbSet<Contest> Contests => Set<Contest>();
    public DbSet<Problem> Problems => Set<Problem>();
    public DbSet<Testcase> Testcases => Set<Testcase>();
    public DbSet<Submission> Submissions => Set<Submission>();
    public DbSet<Announcement> Announcements => Set<Announcement>();
    public DbSet<Clarification> Clarifications => Set<Clarification>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<User>(entity =>
        {
            entity.ToTable("users");
            entity.HasKey(u => u.Id);
            entity.Property(u => u.Id).HasColumnName("id").HasDefaultValueSql("gen_random_uuid()");
            entity.Property(u => u.Username).HasColumnName("username").HasMaxLength(50).IsRequired();
            entity.Property(u => u.Email).HasColumnName("email").HasMaxLength(100).IsRequired();
            entity.Property(u => u.PasswordHash).HasColumnName("password_hash").IsRequired();
            entity.Property(u => u.DisplayName).HasColumnName("display_name").HasMaxLength(100);
            entity.Property(u => u.Role).HasColumnName("role").HasMaxLength(20)
                  .HasConversion<string>().IsRequired();
            entity.Property(u => u.AvatarUrl).HasColumnName("avatar_url");
            entity.Property(u => u.IsActive).HasColumnName("is_active").HasDefaultValue(true);
            entity.Property(u => u.CreatedAt).HasColumnName("created_at").HasDefaultValueSql("NOW()");
            entity.Property(u => u.UpdatedAt).HasColumnName("updated_at").HasDefaultValueSql("NOW()");

            entity.HasIndex(u => u.Username).IsUnique();
            entity.HasIndex(u => u.Email).IsUnique();

            entity.HasMany(u => u.RefreshTokens)
                  .WithOne(rt => rt.User)
                  .HasForeignKey(rt => rt.UserId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasMany(u => u.ContestsCreated)
                  .WithOne(c => c.CreatedBy)
                  .HasForeignKey(c => c.CreatedById)
                  .OnDelete(DeleteBehavior.Restrict);

            entity.HasMany(u => u.Submissions)
                  .WithOne(s => s.User)
                  .HasForeignKey(s => s.UserId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasMany(u => u.AnnouncementsCreated)
                  .WithOne(a => a.CreatedBy)
                  .HasForeignKey(a => a.CreatedById)
                  .OnDelete(DeleteBehavior.Restrict);

            entity.HasMany(u => u.ClarificationsAsked)
                  .WithOne(c => c.User)
                  .HasForeignKey(c => c.UserId)
                  .OnDelete(DeleteBehavior.Restrict);

            entity.HasMany(u => u.ClarificationsAnswered)
                  .WithOne(c => c.AnsweredBy)
                  .HasForeignKey(c => c.AnsweredById)
                  .OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<RefreshToken>(entity =>
        {
            entity.ToTable("refresh_tokens");
            entity.HasKey(rt => rt.Id);
            entity.Property(rt => rt.Id).HasColumnName("id").HasDefaultValueSql("gen_random_uuid()");
            entity.Property(rt => rt.UserId).HasColumnName("user_id");
            entity.Property(rt => rt.Token).HasColumnName("token").IsRequired();
            entity.Property(rt => rt.ExpiresAt).HasColumnName("expires_at");
            entity.Property(rt => rt.CreatedAt).HasColumnName("created_at").HasDefaultValueSql("NOW()");
            entity.Property(rt => rt.Revoked).HasColumnName("revoked").HasDefaultValue(false);
        });

        modelBuilder.Entity<Contest>(entity =>
        {
            entity.ToTable("contests");
            entity.HasKey(c => c.Id);
            entity.Property(c => c.Id).HasColumnName("id").HasDefaultValueSql("gen_random_uuid()");
            entity.Property(c => c.Title).HasColumnName("title").HasMaxLength(200).IsRequired();
            entity.Property(c => c.Description).HasColumnName("description");
            entity.Property(c => c.ContestMode).HasColumnName("contest_mode").HasMaxLength(20)
                  .HasConversion<string>().IsRequired();
            entity.Property(c => c.Status).HasColumnName("status").HasMaxLength(20)
                  .HasConversion<string>().IsRequired();
            entity.Property(c => c.StartTime).HasColumnName("start_time").IsRequired();
            entity.Property(c => c.EndTime).HasColumnName("end_time").IsRequired();
            entity.Property(c => c.FreezeTime).HasColumnName("freeze_time");
            entity.Property(c => c.IsPublic).HasColumnName("is_public").HasDefaultValue(true);
            entity.Property(c => c.CreatedById).HasColumnName("created_by_id");
            entity.Property(c => c.CreatedAt).HasColumnName("created_at").HasDefaultValueSql("NOW()");
            entity.Property(c => c.UpdatedAt).HasColumnName("updated_at").HasDefaultValueSql("NOW()");

            entity.HasMany(c => c.Problems)
                  .WithOne(p => p.Contest)
                  .HasForeignKey(p => p.ContestId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasMany(c => c.Submissions)
                  .WithOne(s => s.Contest)
                  .HasForeignKey(s => s.ContestId)
                  .OnDelete(DeleteBehavior.Restrict);

            entity.HasMany(c => c.Announcements)
                  .WithOne(a => a.Contest)
                  .HasForeignKey(a => a.ContestId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasMany(c => c.Clarifications)
                  .WithOne(cl => cl.Contest)
                  .HasForeignKey(cl => cl.ContestId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<Problem>(entity =>
        {
            entity.ToTable("problems");
            entity.HasKey(p => p.Id);
            entity.Property(p => p.Id).HasColumnName("id").HasDefaultValueSql("gen_random_uuid()");
            entity.Property(p => p.ContestId).HasColumnName("contest_id");
            entity.Property(p => p.Title).HasColumnName("title").HasMaxLength(200).IsRequired();
            entity.Property(p => p.ShortName).HasColumnName("short_name").HasMaxLength(10).IsRequired();
            entity.Property(p => p.StatementHtml).HasColumnName("statement_html");
            entity.Property(p => p.StatementPdfPath).HasColumnName("statement_pdf_path");
            entity.Property(p => p.TimeLimitMs).HasColumnName("time_limit_ms").HasDefaultValue(1000);
            entity.Property(p => p.MemoryLimitKb).HasColumnName("memory_limit_kb").HasDefaultValue(262144);
            entity.Property(p => p.MaxScore).HasColumnName("max_score").HasDefaultValue(100);
            entity.Property(p => p.SortOrder).HasColumnName("sort_order").HasDefaultValue(0);
            entity.Property(p => p.CreatedAt).HasColumnName("created_at").HasDefaultValueSql("NOW()");
            entity.Property(p => p.UpdatedAt).HasColumnName("updated_at").HasDefaultValueSql("NOW()");

            entity.HasMany(p => p.Testcases)
                  .WithOne(t => t.Problem)
                  .HasForeignKey(t => t.ProblemId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasMany(p => p.Submissions)
                  .WithOne(s => s.Problem)
                  .HasForeignKey(s => s.ProblemId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<Testcase>(entity =>
        {
            entity.ToTable("testcases");
            entity.HasKey(t => t.Id);
            entity.Property(t => t.Id).HasColumnName("id").HasDefaultValueSql("gen_random_uuid()");
            entity.Property(t => t.ProblemId).HasColumnName("problem_id");
            entity.Property(t => t.InputPath).HasColumnName("input_path").IsRequired();
            entity.Property(t => t.OutputPath).HasColumnName("output_path").IsRequired();
            entity.Property(t => t.IsSample).HasColumnName("is_sample").HasDefaultValue(false);
            entity.Property(t => t.SortOrder).HasColumnName("sort_order").HasDefaultValue(0);
            entity.Property(t => t.Points).HasColumnName("points").HasDefaultValue(0);
            entity.Property(t => t.CreatedAt).HasColumnName("created_at").HasDefaultValueSql("NOW()");
        });

        modelBuilder.Entity<Submission>(entity =>
        {
            entity.ToTable("submissions");
            entity.HasKey(s => s.Id);
            entity.Property(s => s.Id).HasColumnName("id").HasDefaultValueSql("gen_random_uuid()");
            entity.Property(s => s.ContestId).HasColumnName("contest_id");
            entity.Property(s => s.ProblemId).HasColumnName("problem_id");
            entity.Property(s => s.UserId).HasColumnName("user_id");
            entity.Property(s => s.Language).HasColumnName("language").HasMaxLength(20)
                  .HasConversion<string>().IsRequired();
            entity.Property(s => s.SourceCode).HasColumnName("source_code").IsRequired();
            entity.Property(s => s.Verdict).HasColumnName("verdict").HasMaxLength(30)
                  .HasConversion<string>().IsRequired();
            entity.Property(s => s.Score).HasColumnName("score").HasDefaultValue(0);
            entity.Property(s => s.ExecutionTimeMs).HasColumnName("execution_time_ms");
            entity.Property(s => s.MemoryUsedKb).HasColumnName("memory_used_kb");
            entity.Property(s => s.CompilerOutput).HasColumnName("compiler_output");
            entity.Property(s => s.SubmittedAt).HasColumnName("submitted_at").HasDefaultValueSql("NOW()");
            entity.Property(s => s.JudgedAt).HasColumnName("judged_at");
        });

        modelBuilder.Entity<Announcement>(entity =>
        {
            entity.ToTable("announcements");
            entity.HasKey(a => a.Id);
            entity.Property(a => a.Id).HasColumnName("id").HasDefaultValueSql("gen_random_uuid()");
            entity.Property(a => a.ContestId).HasColumnName("contest_id");
            entity.Property(a => a.Title).HasColumnName("title").HasMaxLength(200).IsRequired();
            entity.Property(a => a.Content).HasColumnName("content").IsRequired();
            entity.Property(a => a.CreatedById).HasColumnName("created_by_id");
            entity.Property(a => a.CreatedAt).HasColumnName("created_at").HasDefaultValueSql("NOW()");
        });

        modelBuilder.Entity<Clarification>(entity =>
        {
            entity.ToTable("clarifications");
            entity.HasKey(c => c.Id);
            entity.Property(c => c.Id).HasColumnName("id").HasDefaultValueSql("gen_random_uuid()");
            entity.Property(c => c.ContestId).HasColumnName("contest_id");
            entity.Property(c => c.ProblemId).HasColumnName("problem_id");
            entity.Property(c => c.UserId).HasColumnName("user_id");
            entity.Property(c => c.Question).HasColumnName("question").IsRequired();
            entity.Property(c => c.Answer).HasColumnName("answer");
            entity.Property(c => c.AnsweredById).HasColumnName("answered_by_id");
            entity.Property(c => c.IsPublic).HasColumnName("is_public").HasDefaultValue(false);
            entity.Property(c => c.CreatedAt).HasColumnName("created_at").HasDefaultValueSql("NOW()");
            entity.Property(c => c.AnsweredAt).HasColumnName("answered_at");

            entity.HasOne(cl => cl.Problem)
                  .WithMany()
                  .HasForeignKey(cl => cl.ProblemId)
                  .OnDelete(DeleteBehavior.Restrict);
        });
    }
}
