using System.ComponentModel.DataAnnotations;
using MiniCMS.Domain.Enums;

namespace MiniCMS.Application.DTOs.User;

public class UpdateUserRequest
{
    [MaxLength(100)]
    public string? DisplayName { get; set; }

    [EmailAddress]
    [MaxLength(100)]
    public string? Email { get; set; }

    public string? AvatarUrl { get; set; }

    [MinLength(8)]
    public string? Password { get; set; }

    public string? ConfirmPassword { get; set; }

    /// <summary>Admin only field</summary>
    public bool? IsActive { get; set; }

    /// <summary>SuperAdmin only field</summary>
    public UserRole? Role { get; set; }
}
