using MiniCMS.Application.DTOs.User;
using MiniCMS.Application.Interfaces;
using MiniCMS.Domain.Enums;
using BCrypt.Net;

namespace MiniCMS.Infrastructure.Services;

public class UserService : IUserService
{
    private readonly IUserRepository _userRepo;

    public UserService(IUserRepository userRepo)
    {
        _userRepo = userRepo;
    }

    public async Task<IEnumerable<UserDto>> GetAllAsync()
    {
        var users = await _userRepo.GetAllAsync();
        return users.Select(MapToDto);
    }

    public async Task<UserDto?> GetByIdAsync(Guid id)
    {
        var user = await _userRepo.GetByIdAsync(id);
        return user is null ? null : MapToDto(user);
    }

    public async Task<UserDto> UpdateAsync(Guid id, UpdateUserRequest request, Guid requesterId, string requesterRole)
    {
        var user = await _userRepo.GetByIdAsync(id)
            ?? throw new KeyNotFoundException($"User {id} not found.");

        // Only owner or admin can update
        bool isOwner = requesterId == id;
        bool isAdmin = requesterRole is "Admin" or "SuperAdmin";

        if (!isOwner && !isAdmin)
            throw new UnauthorizedAccessException("You do not have permission to update this user.");

        if (request.Email is not null && request.Email != user.Email)
        {
            if (await _userRepo.ExistsByEmailAsync(request.Email))
                throw new InvalidOperationException("Email is already in use.");
            user.Email = request.Email;
        }

        if (request.DisplayName is not null)
            user.DisplayName = request.DisplayName;

        if (request.AvatarUrl is not null)
            user.AvatarUrl = request.AvatarUrl;

        if (request.Password is not null)
        {
            if (request.Password != request.ConfirmPassword)
                throw new InvalidOperationException("Passwords do not match.");
            user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.Password, workFactor: 12);
        }

        // Admin-only fields
        if (isAdmin)
        {
            if (request.IsActive.HasValue)
                user.IsActive = request.IsActive.Value;
        }

        // SuperAdmin-only: role change
        if (requesterRole == "SuperAdmin" && request.Role.HasValue)
            user.Role = request.Role.Value;

        await _userRepo.UpdateAsync(user);
        return MapToDto(user);
    }

    public async Task DeleteAsync(Guid id)
    {
        var user = await _userRepo.GetByIdAsync(id)
            ?? throw new KeyNotFoundException($"User {id} not found.");
        await _userRepo.DeleteAsync(id);
    }

    private static UserDto MapToDto(Domain.Entities.User user) => new()
    {
        Id = user.Id,
        Username = user.Username,
        Email = user.Email,
        DisplayName = user.DisplayName,
        Role = user.Role.ToString(),
        AvatarUrl = user.AvatarUrl,
        IsActive = user.IsActive,
        CreatedAt = user.CreatedAt,
        UpdatedAt = user.UpdatedAt
    };
}
