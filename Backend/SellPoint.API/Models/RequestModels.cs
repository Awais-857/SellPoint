using System.ComponentModel.DataAnnotations;
// Add these to your Models folder

namespace SellPoint.API.Models
{
    public class AddToCartModel
    {
        public int ProductId { get; set; }
        public int Quantity { get; set; } = 1;
    }

    public class UpdateCartModel
    {
        public int Quantity { get; set; }
    }

    public class AddressModel
    {
        public string AddressLine1 { get; set; }
        public string? AddressLine2 { get; set; }
        public string City { get; set; }
        public string State { get; set; }
        public string ZipCode { get; set; }
        public string Country { get; set; } = "Pakistan";
        public bool IsDefault { get; set; }
    }

    public class CreateOrderModel
    {
        public int AddressId { get; set; }
        public string PaymentMethod { get; set; } = "CashOnDelivery";
        public string? Notes { get; set; }
    }

    public class BuyNowOrderModel
    {
        public int AddressId { get; set; }
        public int ProductId { get; set; }
        public int Quantity { get; set; } = 1;
        public string PaymentMethod { get; set; } = "CashOnDelivery";
        public string? Notes { get; set; }
    }

    public class CreateProductModel
    {
        [Range(1, int.MaxValue)]
        public int CategoryId { get; set; }

        [Required]
        [StringLength(200)]
        public string ProductName { get; set; } = string.Empty;

        public string? Description { get; set; }

        [Range(typeof(decimal), "0.01", "9999999999999999.99")]
        public decimal Price { get; set; }

        [Range(0, int.MaxValue)]
        public int StockQuantity { get; set; }

        [Range(typeof(decimal), "0", "90")]
        public decimal DiscountPercent { get; set; }

        [StringLength(50)]
        public string? Sku { get; set; }

        [StringLength(255)]
        public string? ImageUrl { get; set; }
    }

    public class UpdateProductModel
    {
        [Range(1, int.MaxValue)]
        public int? CategoryId { get; set; }

        [StringLength(200)]
        public string? ProductName { get; set; }

        public string? Description { get; set; }

        [Range(typeof(decimal), "0.01", "9999999999999999.99")]
        public decimal? Price { get; set; }

        [Range(0, int.MaxValue)]
        public int? StockQuantity { get; set; }

        [Range(typeof(decimal), "0", "90")]
        public decimal? DiscountPercent { get; set; }

        [StringLength(50)]
        public string? Sku { get; set; }

        [StringLength(255)]
        public string? ImageUrl { get; set; }

        public bool? IsActive { get; set; }
    }

    public class ModerateReviewModel
    {
        [Required]
        [RegularExpression("^(Approved|Rejected|Removed)$")]
        public string Decision { get; set; } = string.Empty;

        [StringLength(500)]
        public string? Reason { get; set; }
    }

    public class UpdateStatusModel
    {
        public string Status { get; set; }
    }

    public class CreateCategoryModel
    {
        [Required]
        [StringLength(100)]
        public string CategoryName { get; set; } = string.Empty;

        [StringLength(500)]
        public string? Description { get; set; }

        [Range(1, int.MaxValue)]
        public int? ParentCategoryId { get; set; }

        [StringLength(255)]
        public string? ImageUrl { get; set; }
    }

    public class UpdateCategoryModel
    {
        [Required]
        [StringLength(100)]
        public string CategoryName { get; set; } = string.Empty;

        [StringLength(500)]
        public string? Description { get; set; }

        [Range(1, int.MaxValue)]
        public int? ParentCategoryId { get; set; }

        [StringLength(255)]
        public string? ImageUrl { get; set; }

        // Null means the request is not changing the category's active state.
        public bool? IsActive { get; set; }
    }
}