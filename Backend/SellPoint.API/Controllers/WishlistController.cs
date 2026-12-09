using Microsoft.AspNetCore.Authorization;
using Microsoft.Data.SqlClient;
using Microsoft.AspNetCore.Mvc;
using SellPoint.API.Services;
using System.Security.Claims;

namespace SellPoint.API.Controllers
{
    [Route("api/wishlist")]
    [ApiController]
    [Authorize]
    public class WishlistController : ControllerBase
    {
        private readonly CustomerMarketplaceService _service;
        public WishlistController(CustomerMarketplaceService service) => _service = service;

        private int CurrentCustomerId()
        {
            if (User.FindFirst("userType")?.Value != "Customer") return 0;
            return int.TryParse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value, out var id) ? id : 0;
        }

        [HttpGet]
        public async Task<IActionResult> GetWishlist()
        {
            var customerId = CurrentCustomerId();
            if (customerId == 0) return Forbid();
            try { return Ok(await _service.GetWishlistAsync(customerId)); }
            catch (Exception) { return StatusCode(500, new { message = "Unable to load your wishlist." }); }
        }

        [HttpGet("{productId:int}/status")]
        public async Task<IActionResult> GetStatus(int productId)
        {
            var customerId = CurrentCustomerId();
            if (customerId == 0) return Forbid();
            try { return Ok(new { isSaved = await _service.IsWishlistItemAsync(customerId, productId) }); }
            catch (Exception) { return StatusCode(500, new { message = "Unable to check wishlist status." }); }
        }

        [HttpPost("{productId:int}")]
        public async Task<IActionResult> Add(int productId)
        {
            var customerId = CurrentCustomerId();
            if (customerId == 0) return Forbid();
            try
            {
                await _service.AddWishlistItemAsync(customerId, productId);
                return Ok(new { message = "Product added to wishlist." });
            }
            catch (SqlException ex) when (ex.Number == 50001)
            {
                return BadRequest(new { message = "This product is not currently available." });
            }
            catch (Exception) { return StatusCode(500, new { message = "Unable to update your wishlist." }); }
        }

        [HttpDelete("{productId:int}")]
        public async Task<IActionResult> Remove(int productId)
        {
            var customerId = CurrentCustomerId();
            if (customerId == 0) return Forbid();
            try
            {
                await _service.RemoveWishlistItemAsync(customerId, productId);
                return NoContent();
            }
            catch (Exception) { return StatusCode(500, new { message = "Unable to update your wishlist." }); }
        }
    }
}