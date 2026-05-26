using System.ComponentModel.DataAnnotations;

namespace MiniCMS.Application.DTOs.Auth;

public class RefreshTokenRequest
{
    [Required]
    public string RefreshToken { get; set; } = string.Empty;
}
