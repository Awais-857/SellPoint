using Microsoft.Data.SqlClient;
using System.Data;

namespace SellPoint.API.Services
{
    public class CustomerMarketplaceService
    {
        private readonly string _connectionString;

        public CustomerMarketplaceService(IConfiguration configuration)
        {
            _connectionString = configuration.GetConnectionString("DefaultConnection")
                ?? throw new InvalidOperationException("Connection string 'DefaultConnection' is not configured.");
        }

        public async Task<List<object>> GetPublicStoresAsync()
        {
            var stores = new List<object>();
            const string sql = @"
                SELECT vp.UserID AS StoreId, vp.BusinessName AS StoreName,
                       vp.BusinessDescription AS Description,
                       COUNT(p.ProductID) AS ProductCount
                FROM VendorProfiles vp
                INNER JOIN Users u ON u.UserID = vp.UserID
                LEFT JOIN Products p ON p.VendorID = vp.UserID AND p.IsActive = 1
                WHERE vp.ApprovalStatus = 'Approved' AND u.IsActive = 1
                GROUP BY vp.UserID, vp.BusinessName, vp.BusinessDescription
                HAVING COUNT(p.ProductID) > 0
                ORDER BY vp.BusinessName;";
            using var conn = new SqlConnection(_connectionString);
            using var cmd = new SqlCommand(sql, conn);
            await conn.OpenAsync();
            using var reader = await cmd.ExecuteReaderAsync();
            while (await reader.ReadAsync())
            {
                stores.Add(new
                {
                    storeId = reader.GetInt32(reader.GetOrdinal("StoreId")),
                    storeName = reader.GetString(reader.GetOrdinal("StoreName")),
                    description = reader.IsDBNull(reader.GetOrdinal("Description")) ? null : reader.GetString(reader.GetOrdinal("Description")),
                    productCount = reader.GetInt32(reader.GetOrdinal("ProductCount"))
                });
            }
            return stores;
        }

        public async Task<object?> GetPublicStoreAsync(int storeId)
        {
            const string sql = @"
                SELECT vp.UserID AS StoreId, vp.BusinessName AS StoreName,
                       vp.BusinessDescription AS Description,
                       COUNT(p.ProductID) AS ProductCount
                FROM VendorProfiles vp
                INNER JOIN Users u ON u.UserID = vp.UserID
                LEFT JOIN Products p ON p.VendorID = vp.UserID AND p.IsActive = 1
                WHERE vp.UserID = @StoreId
                  AND vp.ApprovalStatus = 'Approved' AND u.IsActive = 1
                GROUP BY vp.UserID, vp.BusinessName, vp.BusinessDescription
                HAVING COUNT(p.ProductID) > 0;";
            using var conn = new SqlConnection(_connectionString);
            using var cmd = new SqlCommand(sql, conn);
            cmd.Parameters.Add("@StoreId", SqlDbType.Int).Value = storeId;
            await conn.OpenAsync();
            using var reader = await cmd.ExecuteReaderAsync();
            if (!await reader.ReadAsync()) return null;
            return new
            {
                storeId = reader.GetInt32(reader.GetOrdinal("StoreId")),
                storeName = reader.GetString(reader.GetOrdinal("StoreName")),
                description = reader.IsDBNull(reader.GetOrdinal("Description")) ? null : reader.GetString(reader.GetOrdinal("Description")),
                productCount = reader.GetInt32(reader.GetOrdinal("ProductCount"))
            };
        }

        public async Task<List<object>> GetWishlistAsync(int customerId)
        {
            var items = new List<object>();
            using var conn = new SqlConnection(_connectionString);
            using var cmd = new SqlCommand("sp_GetCustomerWishlist", conn) { CommandType = CommandType.StoredProcedure };
            cmd.Parameters.Add("@CustomerID", SqlDbType.Int).Value = customerId;
            await conn.OpenAsync();
            using var reader = await cmd.ExecuteReaderAsync();
            while (await reader.ReadAsync())
            {
                var isVisible = reader.GetBoolean(reader.GetOrdinal("IsVisible"));
                var stockQuantity = reader.IsDBNull(reader.GetOrdinal("StockQuantity")) ? 0 : reader.GetInt32(reader.GetOrdinal("StockQuantity"));
                items.Add(new
                {
                    wishlistItemId = reader.GetInt32(reader.GetOrdinal("WishlistItemID")),
                    productId = reader.GetInt32(reader.GetOrdinal("ProductID")),
                    productName = reader.GetString(reader.GetOrdinal("ProductName")),
                    description = reader.IsDBNull(reader.GetOrdinal("Description")) ? null : reader.GetString(reader.GetOrdinal("Description")),
                    price = reader.IsDBNull(reader.GetOrdinal("Price")) ? (decimal?)null : reader.GetDecimal(reader.GetOrdinal("Price")),
                    discountPercent = reader.IsDBNull(reader.GetOrdinal("DiscountPercent")) ? 0 : reader.GetDecimal(reader.GetOrdinal("DiscountPercent")),
                    stockQuantity,
                    imageUrl = reader.IsDBNull(reader.GetOrdinal("ImageUrl")) ? null : reader.GetString(reader.GetOrdinal("ImageUrl")),
                    businessName = reader.IsDBNull(reader.GetOrdinal("StoreName")) ? null : reader.GetString(reader.GetOrdinal("StoreName")),
                    averageRating = reader.IsDBNull(reader.GetOrdinal("AverageRating")) ? 0 : reader.GetDecimal(reader.GetOrdinal("AverageRating")),
                    reviewCount = reader.IsDBNull(reader.GetOrdinal("ReviewCount")) ? 0 : reader.GetInt32(reader.GetOrdinal("ReviewCount")),
                    isVisible,
                    isAvailable = isVisible && stockQuantity > 0
                });
            }
            return items;
        }

        public async Task AddWishlistItemAsync(int customerId, int productId)
        {
            using var conn = new SqlConnection(_connectionString);
            using var cmd = new SqlCommand("sp_AddCustomerWishlistItem", conn) { CommandType = CommandType.StoredProcedure };
            cmd.Parameters.Add("@CustomerID", SqlDbType.Int).Value = customerId;
            cmd.Parameters.Add("@ProductID", SqlDbType.Int).Value = productId;
            await conn.OpenAsync();
            await cmd.ExecuteScalarAsync();
        }

        public async Task<bool> RemoveWishlistItemAsync(int customerId, int productId)
        {
            using var conn = new SqlConnection(_connectionString);
            using var cmd = new SqlCommand("sp_RemoveCustomerWishlistItem", conn) { CommandType = CommandType.StoredProcedure };
            cmd.Parameters.Add("@CustomerID", SqlDbType.Int).Value = customerId;
            cmd.Parameters.Add("@ProductID", SqlDbType.Int).Value = productId;
            await conn.OpenAsync();
            return Convert.ToInt32(await cmd.ExecuteScalarAsync()) > 0;
        }

        public async Task<bool> IsWishlistItemAsync(int customerId, int productId)
        {
            using var conn = new SqlConnection(_connectionString);
            using var cmd = new SqlCommand("sp_IsProductInCustomerWishlist", conn) { CommandType = CommandType.StoredProcedure };
            cmd.Parameters.Add("@CustomerID", SqlDbType.Int).Value = customerId;
            cmd.Parameters.Add("@ProductID", SqlDbType.Int).Value = productId;
            await conn.OpenAsync();
            return Convert.ToBoolean(await cmd.ExecuteScalarAsync());
        }
    }
}