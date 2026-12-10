using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Hosting;
using Microsoft.Extensions.Hosting;
using Microsoft.IdentityModel.JsonWebTokens;
using Microsoft.IdentityModel.Tokens;
using SellPoint.API.Models;
using SellPoint.API.Services;
using System.Security.Claims;
using System.Text;

namespace SellPoint.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AuthController : ControllerBase
    {
        private readonly DatabaseService _databaseService;
        private readonly IConfiguration _configuration;
        private readonly IWebHostEnvironment _environment;

        public AuthController(DatabaseService databaseService, IConfiguration configuration, IWebHostEnvironment environment)
        {
            _databaseService = databaseService;
            _configuration = configuration;
            _environment = environment;
        }

        [HttpGet("registration-options")]
        public IActionResult GetRegistrationOptions()
        {
            // The UI may offer Admin registration only when the API explicitly enables it.
            bool adminRegistrationEnabled = _environment.IsDevelopment()
                && _configuration.GetValue<bool>("Features:EnableAdminRegistrationInDevelopment");

            return Ok(new { adminRegistrationEnabled });
        }

        [HttpPost("register")]
        public async Task<IActionResult> Register([FromBody] RegisterModel model)
        {
            try
            {
                // Admin registration is a local development demonstration only.
                if (model.UserType == "Admin" && (!_environment.IsDevelopment()
                    || !_configuration.GetValue<bool>("Features:EnableAdminRegistrationInDevelopment")))
                    return BadRequest(new { message = "Admin registration is available only in the Development environment." });

                // Validate role-specific fields before creating the user record.
                if (model.UserType == "Vendor" && string.IsNullOrWhiteSpace(model.BusinessName))
                    return BadRequest(new { message = "Business Name is required for vendors." });

                var exists = await _databaseService.CheckUserExists(model.Username, model.Email);
                if (exists.UsernameExists) return BadRequest(new { message = "Username already exists" });
                if (exists.EmailExists) return BadRequest(new { message = "Email already exists" });

                string hashedPassword = BCrypt.Net.BCrypt.HashPassword(model.Password);
                int userId = await _databaseService.RegisterUser(model, hashedPassword);
        
                switch (model.UserType)
                {
                    case "Vendor":
                        await _databaseService.CreateVendorProfile(userId, model);
                        return Ok(new
                        {
                            message = "Registration successful!",
                            userId,
                            userType = model.UserType
                        });
                    case "Admin":
                        await _databaseService.CreateAdminProfile(userId, model);
                        break;
                    default:
                        await _databaseService.CreateCustomerProfile(userId);
                        break;
                }
        
                return Ok(new { message = "Registration successful!", userId, userType = model.UserType });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Registration failed", error = ex.Message });
            }
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginModel model)
        {
            try
            {
                var user = await _databaseService.ValidateUser(model.UsernameOrEmail);
                if (user == null) return BadRequest(new { message = "Invalid username or email" });
                if (user.IsLocked) return BadRequest(new { message = "Account is locked. Please reset your password." });
                if (!user.IsActive)
                {
                    return BadRequest(new { message = "Your account has been suspended. Please contact support." });
                }

                // ========== VENDOR APPROVAL CHECK ==========
                // If user is a vendor, check if their profile is approved
                if (user.UserType == "Vendor")
                {
                    var vendorProfile = await _databaseService.GetVendorProfile(user.UserID);
                    if (vendorProfile == null || vendorProfile.ApprovalStatus != "Approved")
                    {
                        return BadRequest(new { message = "Your vendor account is pending admin approval. You will be notified once approved." });
                    }
                }
                // ===========================================

                bool validPassword = BCrypt.Net.BCrypt.Verify(model.Password, user.PasswordHash);
                if (!validPassword)
                {
                    await _databaseService.UpdateLoginFailure(model.UsernameOrEmail,
                        HttpContext.Connection.RemoteIpAddress?.ToString(),
                        Request.Headers["User-Agent"].ToString());
                    return BadRequest(new { message = "Invalid password" });
                }

                await _databaseService.UpdateLoginSuccess(user.UserID,
                    HttpContext.Connection.RemoteIpAddress?.ToString(),
                    Request.Headers["User-Agent"].ToString());

                var token = GenerateJwtToken(user);
                return Ok(new LoginResponse { Token = token, Username = user.Username, Email = user.Email, UserType = user.UserType, UserId = user.UserID });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Login failed", error = ex.Message });
            }
        }

        [HttpPost("forgot-password")]
        public async Task<IActionResult> ForgotPassword([FromBody] ForgotPasswordModel model)
        {
            try
            {
                // 1. Feature flag check
                if (!_environment.IsDevelopment()
                    || !_configuration.GetValue<bool>("Features:EnablePasswordReset"))
                {
                    return BadRequest(new { message = "Password reset is temporarily disabled." });
                }

                // 2. Generate token and attempt to store it
                string resetToken = Guid.NewGuid().ToString();
                var userId = await _databaseService.RequestPasswordReset(model.Email, resetToken);

                // The reset token is returned only by the local Development API,
                // where the UI can demonstrate the flow without an email service.
                // Never expose reset tokens in Production responses.
                var response = new
                {
                    message = "If your email is registered, a password reset link is available in the local development demo.",
                    resetToken = _environment.IsDevelopment()
                        && _configuration.GetValue<bool>("Features:ExposePasswordResetTokenInDevelopment")
                        && userId.HasValue
                            ? resetToken
                            : null
                };
                return Ok(response);
            }
            catch (Exception ex)
            {
                // Log the error internally, but return a generic message
                return StatusCode(500, new { message = "Failed to process request. Please try again later." });
            }
        }

        [HttpPost("reset-password")]
        public async Task<IActionResult> ResetPassword([FromBody] ResetPasswordModel model)
        {
            try
            {
                if (!_environment.IsDevelopment()
                    || !_configuration.GetValue<bool>("Features:EnablePasswordReset"))
                {
                    return BadRequest(new { message = "Password reset is temporarily disabled." });
                }
                var userId = await _databaseService.ValidateResetToken(model.Token);
                if (!userId.HasValue) return BadRequest(new { message = "Invalid or expired reset link." });

                string hashedPassword = BCrypt.Net.BCrypt.HashPassword(model.NewPassword);
                var result = await _databaseService.ResetPassword(model.Token, hashedPassword);

                return result ? Ok(new { message = "Password reset successful!" }) : BadRequest(new { message = "Failed to reset password" });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "An error occurred. Please try again." });
            }
        }

        [HttpGet("test")]
        public IActionResult Test() => Ok(new { message = "API is working!" });
        private string GenerateJwtToken(User user)
        {
            var tokenHandler = new JsonWebTokenHandler();
            var jwtKey = _configuration["Jwt:Key"] ?? throw new InvalidOperationException("JWT Key is not configured");
            var key = Encoding.ASCII.GetBytes(jwtKey);

            var tokenDescriptor = new SecurityTokenDescriptor
            {
                Subject = new ClaimsIdentity(new[]
                {
            new Claim(ClaimTypes.NameIdentifier, user.UserID.ToString()),
            new Claim(ClaimTypes.Name, user.Username),
            new Claim(ClaimTypes.Email, user.Email),
            new Claim(ClaimTypes.Role, user.UserType),  // IMPORTANT: This is for role-based auth
            new Claim("userType", user.UserType),
            new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString())
        }),
                Expires = DateTime.UtcNow.AddHours(Convert.ToInt32(_configuration["Jwt:ExpiryInHours"] ?? "24")),
                Issuer = _configuration["Jwt:Issuer"],
                Audience = _configuration["Jwt:Audience"],
                SigningCredentials = new SigningCredentials(new SymmetricSecurityKey(key), SecurityAlgorithms.HmacSha256)
            };
            return tokenHandler.CreateToken(tokenDescriptor);
        }
    }
}
