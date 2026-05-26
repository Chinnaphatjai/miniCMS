using MiniCMS.Application.DTOs.User;

namespace MiniCMS.Application.Interfaces;

public interface IUserService
{
    Task<IEnumerable<UserDto>> GetAllAsync();
    Task<UserDto?> GetByIdAsync(Guid id);
    Task<UserDto> UpdateAsync(Guid id, UpdateUserRequest request, Guid requesterId, string requesterRole);
    Task DeleteAsync(Guid id);
}
