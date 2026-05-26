using Microsoft.AspNetCore.Mvc;

namespace MiniCMS.API.Controllers
{
    [ApiController]
    [Route("health")]
    [Produces("application/json")]
    public class HealthController : ControllerBase
    {
        [HttpGet]
        public IActionResult GetHealth()
        {
            return Ok(new { status = "ok", version = "2.0" });
        }
    }
}
