/*
    SellPoint API authorization and public product visibility migration
    Apply this migration to an existing SellPoint_db before deploying the
    matching API code from fix/api-authorization-and-public-product-visibility.

    Changes:
      - Scope cart item quantity updates and removals to the authenticated customer.
      - Scope order detail reads to Admin, the owning Customer, or a Vendor
        with at least one item in that order.
      - Hide inactive products and products belonging to inactive, non-vendor,
        pending, rejected, or suspended vendor accounts from public product APIs.
*/

CREATE OR ALTER PROCEDURE sp_UpdateCartQuantity
    @CartID INT,
    @CustomerID INT,
    @Quantity INT
AS
BEGIN
    SET NOCOUNT ON;

    IF @Quantity <= 0
    BEGIN
        DELETE FROM ShoppingCart
        WHERE CartID = @CartID AND CustomerID = @CustomerID;
        SELECT @@ROWCOUNT AS RowsAffected;
    END
    ELSE
    BEGIN
        UPDATE ShoppingCart
        SET Quantity = @Quantity
        WHERE CartID = @CartID AND CustomerID = @CustomerID;
        SELECT @@ROWCOUNT AS RowsAffected;
    END
END;
GO

CREATE OR ALTER PROCEDURE sp_RemoveFromCart
    @CartID INT,
    @CustomerID INT
AS
BEGIN
    SET NOCOUNT ON;

    DELETE FROM ShoppingCart
    WHERE CartID = @CartID AND CustomerID = @CustomerID;

    SELECT @@ROWCOUNT AS RowsAffected;
END;
GO

CREATE OR ALTER PROCEDURE sp_GetOrderById
    @OrderID INT,
    @UserID INT,
    @UserType NVARCHAR(20)
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        o.OrderID, o.CustomerID, o.AddressID, o.OrderDate, o.OrderStatus, o.PaymentStatus,
        o.PaymentMethod, o.SubTotal, o.ShippingCost, o.TaxAmount, o.DiscountAmount, o.TotalAmount,
        o.TrackingNumber, o.Notes, o.EstimatedDeliveryDate,
        CONCAT(u.FirstName, ' ', u.LastName) AS CustomerName,
        a.AddressLine1, a.AddressLine2, a.City, a.State, a.ZipCode, a.Country
    FROM Orders o
    INNER JOIN Users u ON o.CustomerID = u.UserID
    INNER JOIN Addresses a ON o.AddressID = a.AddressID
    WHERE o.OrderID = @OrderID
      AND (
          @UserType = 'Admin'
          OR (@UserType = 'Customer' AND o.CustomerID = @UserID)
          OR (
              @UserType = 'Vendor'
              AND EXISTS (
                  SELECT 1
                  FROM OrderItems oi
                  WHERE oi.OrderID = o.OrderID
                    AND oi.VendorID = @UserID
              )
          )
      );
END;
GO

CREATE OR ALTER PROCEDURE sp_GetProducts
    @CategoryID INT = NULL,
    @VendorID INT = NULL,
    @MinPrice DECIMAL(18,2) = NULL,
    @MaxPrice DECIMAL(18,2) = NULL,
    @SearchTerm NVARCHAR(200) = NULL,
    @SortBy NVARCHAR(20) = 'CreatedDate',
    @SortOrder NVARCHAR(4) = 'DESC',
    @PageNumber INT = 1,
    @PageSize INT = 20
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @Offset INT = (@PageNumber - 1) * @PageSize;

    SELECT
        p.ProductID, p.VendorID, p.CategoryID, p.ProductName, p.Description,
        p.Price, p.StockQuantity, p.DiscountPercent, p.SKU, p.ImageUrl, p.IsActive,
        p.CreatedDate,
        c.CategoryName,
        CONCAT(u.FirstName, ' ', u.LastName) AS VendorName,
        vp.BusinessName,
        ISNULL(AVG(r.Rating), CAST(0 AS DECIMAL(18,2))) AS AverageRating,
        COUNT(r.ReviewID) AS ReviewCount,
        COUNT(*) OVER() AS TotalCount
    FROM Products p
    INNER JOIN Categories c ON p.CategoryID = c.CategoryID
    INNER JOIN Users u ON p.VendorID = u.UserID
    INNER JOIN VendorProfiles vp ON u.UserID = vp.UserID
    LEFT JOIN Reviews r ON p.ProductID = r.ProductID AND r.IsApproved = 1
    WHERE p.IsActive = 1
      AND u.IsActive = 1
      AND u.UserType = 'Vendor'
      AND vp.ApprovalStatus = 'Approved'
      AND (@CategoryID IS NULL OR p.CategoryID = @CategoryID)
      AND (@VendorID IS NULL OR p.VendorID = @VendorID)
      AND (@MinPrice IS NULL OR p.Price >= @MinPrice)
      AND (@MaxPrice IS NULL OR p.Price <= @MaxPrice)
      AND (@SearchTerm IS NULL OR p.ProductName LIKE '%' + @SearchTerm + '%' OR p.Description LIKE '%' + @SearchTerm + '%')
    GROUP BY
        p.ProductID, p.VendorID, p.CategoryID, p.ProductName, p.Description,
        p.Price, p.StockQuantity, p.DiscountPercent, p.SKU, p.ImageUrl, p.IsActive,
        p.CreatedDate, c.CategoryName, u.FirstName, u.LastName, vp.BusinessName
    ORDER BY
        CASE WHEN @SortBy = 'Price' AND @SortOrder = 'ASC' THEN p.Price END ASC,
        CASE WHEN @SortBy = 'Price' AND @SortOrder = 'DESC' THEN p.Price END DESC,
        CASE WHEN @SortBy = 'Name' AND @SortOrder = 'ASC' THEN p.ProductName END ASC,
        CASE WHEN @SortBy = 'Name' AND @SortOrder = 'DESC' THEN p.ProductName END DESC,
        CASE WHEN @SortBy = 'CreatedDate' AND @SortOrder = 'ASC' THEN p.CreatedDate END ASC,
        CASE WHEN @SortBy = 'CreatedDate' AND @SortOrder = 'DESC' THEN p.CreatedDate END DESC,
        CASE WHEN @SortBy = 'Popularity' THEN COUNT(r.ReviewID) END DESC
    OFFSET @Offset ROWS FETCH NEXT @PageSize ROWS ONLY;
END;
GO

CREATE OR ALTER PROCEDURE sp_GetProductById
    @ProductID INT
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        p.ProductID, p.VendorID, p.CategoryID, p.ProductName, p.Description,
        p.Price, p.StockQuantity, p.DiscountPercent, p.SKU, p.ImageUrl, p.IsActive,
        p.CreatedDate, p.ModifiedDate,
        c.CategoryName,
        CONCAT(u.FirstName, ' ', u.LastName) AS VendorName,
        vp.BusinessName,
        ISNULL(CAST(AVG(CASE WHEN r.IsApproved = 1 THEN CAST(r.Rating AS DECIMAL(18,2)) ELSE NULL END) AS DECIMAL(18,2)), 0.00) AS AverageRating,
        COUNT(CASE WHEN r.IsApproved = 1 THEN 1 ELSE NULL END) AS ReviewCount
    FROM Products p
    INNER JOIN Categories c ON p.CategoryID = c.CategoryID
    INNER JOIN Users u ON p.VendorID = u.UserID
    INNER JOIN VendorProfiles vp ON u.UserID = vp.UserID
    LEFT JOIN Reviews r ON p.ProductID = r.ProductID
    WHERE p.ProductID = @ProductID
      AND p.IsActive = 1
      AND u.IsActive = 1
      AND u.UserType = 'Vendor'
      AND vp.ApprovalStatus = 'Approved'
    GROUP BY
        p.ProductID, p.VendorID, p.CategoryID, p.ProductName, p.Description,
        p.Price, p.StockQuantity, p.DiscountPercent, p.SKU, p.ImageUrl, p.IsActive,
        p.CreatedDate, p.ModifiedDate, c.CategoryName, u.FirstName, u.LastName, vp.BusinessName;
END;
GO
