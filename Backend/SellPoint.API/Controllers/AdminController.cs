using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;
using SellPoint.API.Models;
using SellPoint.API.Services;
using System.Security.Claims;
using Microsoft.Extensions.Configuration;

namespace SellPoint.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(Roles = "Admin")]
    public class AdminController : ControllerBase
    {
        private readonly DatabaseService _databaseService;
        private readonly IConfiguration _configuration;

        public AdminController(DatabaseService databaseService, IConfiguration configuration)
        {
            _databaseService = databaseService;
            _configuration = configuration;
        }

        private async Task<int> GetCurrentUserId()
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            return int.TryParse(userIdClaim, out int userId) ? userId : 0;
        }

        // ========== Vendor Management ==========

        // GET: api/admin/vendors
        [HttpGet("vendors")]
        public async Task<IActionResult> GetAllVendors([FromQuery] string? status = null)
        {
            try
            {
                var vendors = await _databaseService.GetAllVendors(status);
                return Ok(vendors);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Failed to get vendors", error = ex.Message });
            }
        }

        // GET: api/admin/reviews?status=All|Pending|Approved|Rejected|Removed
        [HttpGet("reviews")]
        public async Task<IActionResult> GetAdminReviews([FromQuery] string status = "All")
        {
            var allowedStatuses = new[] { "All", "Pending", "Approved", "Rejected", "Removed" };
            if (!allowedStatuses.Contains(status, StringComparer.OrdinalIgnoreCase))
                return BadRequest(new { message = "Invalid review status." });

            try
            {
                var reviews = await _databaseService.GetAdminReviews(
                    allowedStatuses.First(value => value.Equals(status, StringComparison.OrdinalIgnoreCase)));
                return Ok(reviews);
            }
            catch (Exception)
            {
                return StatusCode(500, new { message = "Failed to get reviews." });
            }
        }

        // PUT: api/admin/reviews/{reviewId}/moderate
        [HttpPut("reviews/{reviewId}/moderate")]
        public async Task<IActionResult> ModerateReview(int reviewId, [FromBody] ModerateReviewModel model)
        {
            if (reviewId <= 0)
                return BadRequest(new { message = "A valid review ID is required." });
            if (model == null)
                return BadRequest(new { message = "A moderation decision is required." });

            try
            {
                var result = await _databaseService.ModerateReview(
                    reviewId, model.Decision, model.Decision == "Rejected" ? model.Reason?.Trim() : null);
                if (result.Success)
                    return Ok(new { message = result.Message });

                if (result.Message == "Review not found")
                    return NotFound(new { message = result.Message });
                return Conflict(new { message = result.Message });
            }
            catch (Exception)
            {
                return StatusCode(500, new { message = "Failed to moderate review." });
            }
        }

        // GET: api/admin/reviews/pending
[HttpGet("reviews/pending")]
public async Task<IActionResult> GetPendingReviews()
{
    try
    {
        var reviews = await _databaseService.GetPendingReviews();
        return Ok(reviews);
    }
    catch (Exception ex)
    {
        return StatusCode(500, new { message = "Failed to get pending reviews", error = ex.Message });
    }
}

// PUT: api/admin/reviews/{reviewId}/approve
[HttpPut("reviews/{reviewId}/approve")]
public async Task<IActionResult> ApproveReview(int reviewId)
{
    try
    {
        var result = await _databaseService.ApproveReview(reviewId);
        if (result)
            return Ok(new { message = "Review approved successfully" });
        else
            return NotFound(new { message = "Review not found" });
    }
    catch (Exception ex)
    {
        return StatusCode(500, new { message = "Failed to approve review", error = ex.Message });
    }
}

        // POST: api/admin/vendors/approve
        [HttpPost("vendors/approve")]
        public async Task<IActionResult> ApproveVendor([FromBody] ApproveVendorModel model)
        {
            try
            {
                // Validate input
                if (model.UserID <= 0)
                {
                    return BadRequest(new { message = "Invalid vendor ID" });
                }

                var adminId = await GetCurrentUserId();
                if (adminId == 0)
                {
                    return Unauthorized(new { message = "Admin not found" });
                }

                var result = await _databaseService.UpdateVendorApproval(model.UserID, adminId, "Approved", null);

                if (result)
                {
                    return Ok(new { success = true, message = "Vendor approved successfully!" });
                }
                else
                {
                    return BadRequest(new { success = false, message = "Failed to approve vendor. Vendor may not exist." });
                }
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Failed to approve vendor", error = ex.Message });
            }
        }

        // POST: api/admin/vendors/reject
        [HttpPost("vendors/reject")]
        public async Task<IActionResult> RejectVendor([FromBody] ApproveVendorModel model)
        {
            try
            {
                if (model.UserID <= 0)
                {
                    return BadRequest(new { message = "Invalid vendor ID" });
                }

                if (string.IsNullOrEmpty(model.RejectionReason))
                {
                    return BadRequest(new { message = "Rejection reason is required" });
                }

                var adminId = await GetCurrentUserId();
                if (adminId == 0)
                {
                    return Unauthorized(new { message = "Admin not found" });
                }

                var result = await _databaseService.UpdateVendorApproval(model.UserID, adminId, "Rejected", model.RejectionReason);

                if (result)
                {
                    return Ok(new { success = true, message = "Vendor rejected successfully!" });
                }
                else
                {
                    return BadRequest(new { success = false, message = "Failed to reject vendor" });
                }
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Failed to reject vendor", error = ex.Message });
            }
        }

        // PUT: api/admin/vendors/{userId}/toggle-status
        [HttpPut("vendors/{userId}/toggle-status")]
        public async Task<IActionResult> ToggleVendorStatus(int userId)
        {
            try
            {
                if (userId <= 0)
                {
                    return BadRequest(new { message = "Invalid user ID" });
                }

                var result = await _databaseService.ToggleUserStatus(userId);

                if (result)
                {
                    return Ok(new { success = true, message = "Vendor status updated successfully" });
                }
                else
                {
                    return NotFound(new { success = false, message = "Vendor not found" });
                }
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Failed to update vendor status", error = ex.Message });
            }
        }

        // GET: api/admin/vendors/pending
        [HttpGet("vendors/pending")]
        public async Task<IActionResult> GetPendingVendors()
        {
            try
            {
                var vendors = await _databaseService.GetPendingVendors();
                return Ok(vendors);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Failed to get pending vendors", error = ex.Message });
            }
        }

        // ========== Category Management ==========

        private IActionResult HandleCategorySqlException(SqlException exception, string operation)
        {
            return exception.Number switch
            {
                2601 or 2627 => Conflict(new { message = "A category with this name already exists." }),
                51001 => BadRequest(new { message = "The selected parent category must exist and be active." }),
                51002 => BadRequest(new { message = "A category with active products cannot be deactivated." }),
                51003 => BadRequest(new { message = "A category cannot be its own parent or one of its descendants." }),
                51004 => NotFound(new { message = "Category not found." }),
                51005 => BadRequest(new { message = "A category with active subcategories cannot be deactivated." }),
                _ => StatusCode(500, new { message = $"Failed to {operation} category.", error = "A database error occurred." })
            };
        }

        [HttpGet("categories")]
        public async Task<IActionResult> GetCategories([FromQuery] int? parentId = null, [FromQuery] bool includeInactive = false)
        {
            try
            {
                var categories = await _databaseService.GetCategories(parentId, includeInactive);
                return Ok(categories);
            }
            catch (Exception)
            {
                return StatusCode(500, new { message = "Failed to get categories." });
            }
        }

        [HttpPost("categories")]
        public async Task<IActionResult> CreateCategory([FromBody] CreateCategoryModel model)
        {
            if (model == null || string.IsNullOrWhiteSpace(model.CategoryName))
            {
                return BadRequest(new { message = "Category name is required." });
            }

            model.CategoryName = model.CategoryName.Trim();

            try
            {
                var categoryId = await _databaseService.CreateCategory(model);
                return Ok(new { categoryId, message = "Category created successfully." });
            }
            catch (SqlException exception)
            {
                return HandleCategorySqlException(exception, "create");
            }
            catch (Exception)
            {
                return StatusCode(500, new { message = "Failed to create category." });
            }
        }

        [HttpPut("categories/{id}")]
        public async Task<IActionResult> UpdateCategory(int id, [FromBody] UpdateCategoryModel model)
        {
            if (id <= 0 || model == null || string.IsNullOrWhiteSpace(model.CategoryName))
            {
                return BadRequest(new { message = "A valid category ID and category name are required." });
            }

            model.CategoryName = model.CategoryName.Trim();

            try
            {
                var result = await _databaseService.UpdateCategory(id, model);
                return result
                    ? Ok(new { success = true, message = "Category updated successfully." })
                    : NotFound(new { message = $"Category with ID {id} was not found." });
            }
            catch (SqlException exception)
            {
                return HandleCategorySqlException(exception, "update");
            }
            catch (Exception)
            {
                return StatusCode(500, new { message = "Failed to update category." });
            }
        }

        [HttpDelete("categories/{id}")]
        public async Task<IActionResult> DeleteCategory(int id)
        {
            if (id <= 0) return BadRequest(new { message = "A valid category ID is required." });

            try
            {
                var result = await _databaseService.DeleteCategory(id);
                return result
                    ? Ok(new { message = "Category deactivated successfully." })
                    : NotFound(new { message = "Category not found." });
            }
            catch (SqlException exception)
            {
                return HandleCategorySqlException(exception, "deactivate");
            }
            catch (Exception)
            {
                return StatusCode(500, new { message = "Failed to deactivate category." });
            }
        }

        [HttpPut("categories/{id}/toggle-status")]
        public async Task<IActionResult> ToggleCategoryStatus(int id)
        {
            if (id <= 0) return BadRequest(new { message = "A valid category ID is required." });

            try
            {
                var result = await _databaseService.ToggleCategoryStatus(id);
                return result
                    ? Ok(new { message = "Category status updated successfully." })
                    : NotFound(new { message = "Category not found." });
            }
            catch (SqlException exception)
            {
                return HandleCategorySqlException(exception, "update status for");
            }
            catch (Exception)
            {
                return StatusCode(500, new { message = "Failed to update category status." });
            }
        }

        // ========== Reports ==========
        [HttpGet("reports/sales")]
        public async Task<IActionResult> GetSalesReport(
            [FromQuery] string type = "daily",
            [FromQuery] string? fromDate = null,
            [FromQuery] string? toDate = null)
        {
            if (!new[] { "daily", "weekly", "monthly", "yearly" }.Contains(type?.ToLowerInvariant()))
                return BadRequest(new { message = "Choose a valid report grouping." });

            var dateError = ValidateReportDateRange(fromDate, toDate);
            if (dateError != null) return dateError;

            try
            {
                var report = await _databaseService.GetSalesReport(type.ToLowerInvariant(), fromDate, toDate);
                return Ok(report);
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
            catch (Exception)
            {
                return StatusCode(500, new { message = "Failed to get sales report." });
            }
        }

        [HttpGet("reports/top-vendors")]
        public async Task<IActionResult> GetTopVendors(
            [FromQuery] string? fromDate = null,
            [FromQuery] string? toDate = null,
            [FromQuery] int topN = 5)
        {
            var dateError = ValidateReportDateRange(fromDate, toDate);
            if (dateError != null) return dateError;

            try
            {
                var vendors = await _databaseService.GetTopVendors(fromDate, toDate, topN);
                return Ok(vendors);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Failed to get top vendors", error = ex.Message });
            }
        }

        [HttpGet("reports/top-products")]
        public async Task<IActionResult> GetTopProducts(
            [FromQuery] string? fromDate = null,
            [FromQuery] string? toDate = null,
            [FromQuery] int topN = 5)
        {
            var dateError = ValidateReportDateRange(fromDate, toDate);
            if (dateError != null) return dateError;

            try
            {
                var products = await _databaseService.GetTopProducts(fromDate, toDate, topN);
                return Ok(products);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Failed to get top products", error = ex.Message });
            }
        }

        [HttpGet("dashboard/stats")]
        public async Task<IActionResult> GetDashboardStats()
        {
            try
            {
                var stats = await _databaseService.GetDashboardStats();
                return Ok(stats);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Failed to get dashboard stats", error = ex.Message });
            }
        }

        [HttpGet("public/categories")]
        [AllowAnonymous]
        public async Task<IActionResult> GetPublicCategories()
        {
            try
            {
                var categories = await _databaseService.GetCategories(null, false);
                var activeCategories = categories.Where(c => c.IsActive).ToList();
                return Ok(activeCategories);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Failed to get categories", error = ex.Message });
            }
        }

        // ========== Order Management ==========
[HttpGet("orders")]
public async Task<IActionResult> GetAllOrders(
    [FromQuery] string? status = null,
    [FromQuery] DateTime? fromDate = null,
    [FromQuery] DateTime? toDate = null,
    [FromQuery] int page = 1,
    [FromQuery] int pageSize = 50)
{
    try
    {
        var orders = await _databaseService.GetAllOrders(status, fromDate, toDate, page, pageSize);
        return Ok(orders);
    }
    catch (Exception ex)
    {
        return StatusCode(500, new { message = "Failed to get orders", error = ex.Message });
    }
}

[HttpGet("orders/{id}")]
public async Task<IActionResult> GetAdminOrderDetail(int id)
{
    try
    {
        var order = await _databaseService.GetAdminOrderDetail(id);
        return order == null ? NotFound() : Ok(order);
    }
    catch (Exception ex)
    {
        return StatusCode(500, new { message = "Failed to get order details", error = ex.Message });
    }
}

// ========== Dispute Management ==========
[HttpGet("disputes")]
public async Task<IActionResult> GetAllDisputes([FromQuery] string? status = null)
{
    try
    {
        var disputes = await _databaseService.GetAllDisputes(status);
        return Ok(disputes);
    }
    catch (Exception ex)
    {
        return StatusCode(500, new { message = "Failed to get disputes", error = ex.Message });
    }
}

[HttpPost("disputes/resolve/{disputeId}")]
public async Task<IActionResult> ResolveDispute(int disputeId, [FromBody] ResolveDisputeModel model)
{
    if (model == null || string.IsNullOrWhiteSpace(model.AdminNotes))
        return BadRequest(new { message = "Admin notes are required." });
    if (model.AdminNotes.Trim().Length > 2000)
        return BadRequest(new { message = "Admin notes cannot exceed 2,000 characters." });
    if (!new[] { "UnderReview", "Resolve", "Reject", "CancelOrder", "Refund" }.Contains(model.Action))
        return BadRequest(new { message = "Choose a valid dispute decision." });

    try
    {
        var result = await _databaseService.ResolveDispute(disputeId, model);
        return result
            ? Ok(new { message = "Dispute decision saved successfully" })
            : BadRequest(new { message = "The dispute is no longer open or the selected action is not permitted." });
    }
    // Stored-procedure validation errors are safe to return as client-facing 400 responses.
    catch (SqlException ex) when (ex.Number >= 51020)
    {
        return BadRequest(new { message = ex.Message });
    }
    catch (Exception)
    {
        return StatusCode(500, new { message = "Failed to save the dispute decision." });
    }
}
        private IActionResult? ValidateReportDateRange(string? fromDate, string? toDate)
        {
            var validFrom = string.IsNullOrWhiteSpace(fromDate) ||
                DateTime.TryParseExact(fromDate, "yyyy-MM-dd", System.Globalization.CultureInfo.InvariantCulture,
                    System.Globalization.DateTimeStyles.None, out _);
            var validTo = string.IsNullOrWhiteSpace(toDate) ||
                DateTime.TryParseExact(toDate, "yyyy-MM-dd", System.Globalization.CultureInfo.InvariantCulture,
                    System.Globalization.DateTimeStyles.None, out _);

            if (!validFrom || !validTo)
                return BadRequest(new { message = "Dates must use the YYYY-MM-DD format." });

            if (!string.IsNullOrWhiteSpace(fromDate) && !string.IsNullOrWhiteSpace(toDate) &&
                DateTime.ParseExact(fromDate, "yyyy-MM-dd", System.Globalization.CultureInfo.InvariantCulture) >
                DateTime.ParseExact(toDate, "yyyy-MM-dd", System.Globalization.CultureInfo.InvariantCulture))
                return BadRequest(new { message = "The start date must be earlier than or equal to the end date." });

            return null;
        }
    }
}