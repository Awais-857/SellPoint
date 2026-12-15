using System;

namespace SellPoint.API.Models
{
    public class PendingReview
    {
        public int ReviewId { get; set; }
        public int ProductId { get; set; }
        public string ProductName { get; set; } = string.Empty;
        public int Rating { get; set; }
        public string? Comment { get; set; }
        public string CustomerName { get; set; } = string.Empty;
        public DateTime CreatedDate { get; set; }
        public string Status { get; set; } = "Pending";
        public string? ModerationReason { get; set; }
        public int? OrderItemId { get; set; }
    }
}