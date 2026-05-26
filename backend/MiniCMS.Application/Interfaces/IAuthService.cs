using MiniCMS.Application.DTOs.Auth;

namespace MiniCMS.Application.Interfaces;

public interface IAuthService
{
    Task<LoginResponse> RegisterAsync(RegisterRequest request, bool isAdminCreating = false);
    Task<LoginResponse> LoginAsync(LoginRequest request);
    Task<LoginResponse> RefreshTokenAsync(RefreshTokenRequest request);
    Task LogoutAsync(LogoutRequest request);
    Task<LoginResponse> GetMeAsync(Guid userId);
}
