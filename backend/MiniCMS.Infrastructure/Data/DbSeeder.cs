using MiniCMS.Domain.Entities;
using MiniCMS.Domain.Enums;
using MiniCMS.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;

namespace MiniCMS.Infrastructure.Data;

public static class DbSeeder
{
    public static async Task SeedAsync(AppDbContext context, IConfiguration config, ILogger logger)
    {
        // Ensure database and schema exists
        await context.Database.EnsureCreatedAsync();

        // Seed SuperAdmin only if no SuperAdmin exists
        bool hasSuperAdmin = await context.Users.AnyAsync(u => u.Role == UserRole.SuperAdmin);
        if (hasSuperAdmin) return;

        var username = config["Seed:SuperAdmin:Username"] ?? "superadmin";
        var email    = config["Seed:SuperAdmin:Email"]    ?? "superadmin@minicms.local";
        var password = config["Seed:SuperAdmin:Password"] ?? "Admin@123456";

        var superAdmin = new User
        {
            Username     = username,
            Email        = email,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(password, workFactor: 12),
            DisplayName  = "Super Administrator",
            Role         = UserRole.SuperAdmin,
            IsActive     = true
        };

        context.Users.Add(superAdmin);
        await context.SaveChangesAsync();

        logger.LogInformation("Seeded SuperAdmin account: {Username}", username);
    }
}
