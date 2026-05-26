using MiniCMS.Application.DTOs.Auth;
using MiniCMS.Application.DTOs.User;
using MiniCMS.Application.Interfaces;
using MiniCMS.Domain.Entities;
using MiniCMS.Domain.Enums;
using BCrypt.Net;
using Microsoft.Extensions.Configuration;

namespace MiniCMS.Infrastructure.Services;

public class AuthService : IAuthService
{
    private readonly IUserRepository _userRepo;
    private readonly IRefreshTokenRepository _refreshTokenRepo;
    private readonly ITokenService _tokenService;
    private readonly IConfiguration _config;

    public AuthService(
        IUserRepository userRepo,
        IRefreshTokenRepository refreshTokenRepo,
        ITokenService tokenService,
        IConfiguration config)
    {
        _userRepo = userRepo;
        _refreshTokenRepo = refreshTokenRepo;
        _tokenService = tokenService;
        _config = config;
    }

    public async Task<LoginResponse> RegisterAsync(RegisterRequest request, bool isAdminCreating = false)
    {
        if (await _userRepo.ExistsByUsernameAsync(request.Username))
            throw new InvalidOperationException("Username is already taken.");

        if (await _userRepo.ExistsByEmailAsync(request.Email))
            throw new InvalidOperationException("Email is already registered.");

        // Only admins can set a specific role; public registration defaults to Student
        var role = (isAdminCreating && request.Role.HasValue)
            ? request.Role.Value
            : UserRole.Student;

        var user = new User
        {
            Username = request.Username,
            Email = request.Email,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.Password, workFactor: 12),
            DisplayName = request.DisplayName ?? request.Username,
            Role = role,
            IsActive = true
        };

        await _userRepo.CreateAsync(user);
        return await BuildLoginResponseAsync(user);
    }

    public async Task<LoginResponse> LoginAsync(LoginRequest request)
    {
        var user = await _userRepo.GetByUsernameOrEmailAsync(request.UsernameOrEmail)
            ?? throw new UnauthorizedAccessException("Invalid credentials.");

        if (!user.IsActive)
            throw new UnauthorizedAccessException("Account is deactivated.");

        if (!BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash))
            throw new UnauthorizedAccessException("Invalid credentials.");

        return await BuildLoginResponseAsync(user);
    }

    public async Task<LoginResponse> RefreshTokenAsync(RefreshTokenRequest request)
    {
        var storedToken = await _refreshTokenRepo.GetByTokenAsync(request.RefreshToken)
            ?? throw new UnauthorizedAccessException("Invalid refresh token.");

        if (!storedToken.IsActive)
            throw new UnauthorizedAccessException("Refresh token has expired or been revoked.");

        // Rotate: revoke old, issue new
        await _refreshTokenRepo.RevokeAsync(storedToken.Token);
        return await BuildLoginResponseAsync(storedToken.User);
    }

    public async Task LogoutAsync(LogoutRequest request)
    {
        await _refreshTokenRepo.RevokeAsync(request.RefreshToken);
    }

    public async Task<LoginResponse> GetMeAsync(Guid userId)
    {
        var user = await _userRepo.GetByIdAsync(userId)
            ?? throw new KeyNotFoundException("User not found.");

        return new LoginResponse
        {
            AccessToken = string.Empty,
            RefreshToken = string.Empty,
            AccessTokenExpiry = DateTime.UtcNow,
            User = MapToUserAuthInfo(user)
        };
    }

    // ── Helpers ──────────────────────────────────────────────────────────────

    private async Task<LoginResponse> BuildLoginResponseAsync(User user)
    {
        var accessToken = _tokenService.GenerateAccessToken(user);
        var refreshTokenValue = _tokenService.GenerateRefreshToken();
        var refreshExpiryDays = int.Parse(_config["Jwt:RefreshTokenExpiryDays"] ?? "7");

        var refreshToken = new RefreshToken
        {
            UserId = user.Id,
            Token = refreshTokenValue,
            ExpiresAt = DateTime.UtcNow.AddDays(refreshExpiryDays)
        };

        await _refreshTokenRepo.CreateAsync(refreshToken);

        var accessExpiryMinutes = int.Parse(_config["Jwt:AccessTokenExpiryMinutes"] ?? "15");

        return new LoginResponse
        {
            AccessToken = accessToken,
            RefreshToken = refreshTokenValue,
            AccessTokenExpiry = DateTime.UtcNow.AddMinutes(accessExpiryMinutes),
            User = MapToUserAuthInfo(user)
        };
    }

    private static UserAuthInfo MapToUserAuthInfo(User user) => new()
    {
        Id = user.Id,
        Username = user.Username,
        Email = user.Email,
        DisplayName = user.DisplayName,
        Role = user.Role.ToString(),
        AvatarUrl = user.AvatarUrl
    };
}
