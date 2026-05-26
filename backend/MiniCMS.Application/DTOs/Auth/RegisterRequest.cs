using System.ComponentModel.DataAnnotations;
using MiniCMS.Domain.Enums;

namespace MiniCMS.Application.DTOs.Auth;

public class RegisterRequest
{
    [Required]
    [MinLength(3)]
    [MaxLength(50)]
    public string Username { get; set; } = string.Empty;

    [Required]
    [EmailAddress]
    [MaxLength(100)]
    public string Email { get; set; } = string.Empty;

    [Required]
    [MinLength(8)]
    public string Password { get; set; } = string.Empty;

    [Required]
    [Compare(nameof(Password))]
    public string ConfirmPassword { get; set; } = string.Empty;

    [MaxLength(100)]
    public string? DisplayName { get; set; }

    /// <summary>
    /// Role is ignored for public registration (defaults to Student).
    /// Only Admin/SuperAdmin can set a specific role.
    /// </summary>
    public UserRole? Role { get; set; }
}
