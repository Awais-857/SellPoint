using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;
using System.ComponentModel.DataAnnotations;
using SellPoint.API.Services;
using System.Security.Claims;

namespace SellPoint.API.Controllers
{
    [Route("api/[controller]s")]
    [ApiController]
    [Authorize]
    public class ReviewController : ControllerBase
    {
        private readonly DatabaseService _databaseService;

        public ReviewController(DatabaseService databaseService)
        {
            _databaseService = databaseService;
        }

        private async Task<int> GetCurrentUserId()
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            return int.TryParse(userIdClaim, out int userId) ? userId : 0;
        }

        // POST: api/reviews
        [HttpPost]
        public async Task<IActionResult> AddReview([FromBody] CreateReviewModel model)
        {
            try
            {
                var userId = await GetCurrentUserId();
                if (userId == 0) return Unauthorized();

                var result = await _databaseService.AddReview(userId, model.ProductId, model.OrderItemId, model.Rating, model.Comment);
                if (result.Success)
                    return Ok(new { message = result.Message, reviewId = result.ReviewId });
                else
                    return BadRequest(new { message = result.Message });
            }
            catch (SqlException ex) when (ex.Number is 2601 or 2627)
            {
                return Conflict(new { message = "You have already reviewed this purchase." });
            }
            catch (Exception)
            {
                return StatusCode(500, new { message = "Failed to add review." });
            }
        }
    }

    public class CreateReviewModel
    {
        [Range(1, int.MaxValue)]
        public int ProductId { get; set; }

        [Range(1, int.MaxValue)]
        public int OrderItemId { get; set; }

        [Range(1, 5)]
        public int Rating { get; set; }

        [StringLength(1000)]
        public string? Comment { get; set; }
    }
}