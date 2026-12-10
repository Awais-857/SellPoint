/*
 SellPoint PR #20 - targeted update for an existing test database.
 Run this script in the existing SellPoint database. It only alters stored
 procedures and does not drop/recreate tables or delete existing data.
*/
CREATE OR ALTER PROCEDURE sp_GetCustomerWishlist
    @CustomerID INT
AS
BEGIN
    SET NOCOUNT ON;
    ;WITH WishlistVisibility AS
    (
        SELECT wi.WishlistItemID, wi.ProductID, wi.AddedDate,
               p.ProductName, p.Description, p.Price, p.DiscountPercent,
               p.StockQuantity, p.ImageUrl, vp.BusinessName AS StoreName,
               CAST(CASE WHEN p.ProductID IS NOT NULL AND p.IsActive = 1
                              AND vendorUser.IsActive = 1 AND vp.ApprovalStatus = 'Approved'
                         THEN 1 ELSE 0 END AS BIT) AS IsVisible
        FROM WishlistItems wi
        LEFT JOIN Products p ON p.ProductID = wi.ProductID
        LEFT JOIN VendorProfiles vp ON vp.UserID = p.VendorID
        LEFT JOIN Users vendorUser ON vendorUser.UserID = vp.UserID
        WHERE wi.CustomerID = @CustomerID
    )
    SELECT w.WishlistItemID, w.ProductID, w.AddedDate,
           CASE WHEN w.IsVisible = 1 THEN w.ProductName ELSE N'Unavailable product' END AS ProductName,
           CASE WHEN w.IsVisible = 1 THEN w.Description ELSE NULL END AS Description,
           CASE WHEN w.IsVisible = 1 THEN w.Price ELSE NULL END AS Price,
           CASE WHEN w.IsVisible = 1 THEN w.DiscountPercent ELSE NULL END AS DiscountPercent,
           CASE WHEN w.IsVisible = 1 THEN w.StockQuantity ELSE NULL END AS StockQuantity,
           CASE WHEN w.IsVisible = 1 THEN w.ImageUrl ELSE NULL END AS ImageUrl,
           CASE WHEN w.IsVisible = 1 THEN w.StoreName ELSE NULL END AS StoreName,
           CASE WHEN w.IsVisible = 1 THEN ISNULL(reviewStats.AverageRating, 0) ELSE 0 END AS AverageRating,
           CASE WHEN w.IsVisible = 1 THEN ISNULL(reviewStats.ReviewCount, 0) ELSE 0 END AS ReviewCount,
           w.IsVisible
    FROM WishlistVisibility w
    OUTER APPLY
    (
        SELECT AVG(CAST(r.Rating AS DECIMAL(5,2))) AS AverageRating, COUNT(*) AS ReviewCount
        FROM Reviews r WHERE r.ProductID = w.ProductID AND r.IsApproved = 1
    ) reviewStats
    ORDER BY w.AddedDate DESC;
END;
GO


-- Create a Buy Now order directly from one public product.
-- This procedure intentionally does not read or modify ShoppingCart.
CREATE OR ALTER PROCEDURE sp_CreateBuyNowOrder
    @CustomerID INT, @AddressID INT, @ProductID INT, @Quantity INT,
    @PaymentMethod NVARCHAR(50) = 'CashOnDelivery', @Notes NVARCHAR(500) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;
    IF @Quantity < 1 OR @Quantity > 99 THROW 50010, 'Choose a quantity between 1 and 99.', 1;
    IF @PaymentMethod <> 'CashOnDelivery' THROW 50011, 'Buy Now currently supports Cash on Delivery only.', 1;
    IF NOT EXISTS (SELECT 1 FROM Users WHERE UserID=@CustomerID AND UserType='Customer' AND IsActive=1)
        THROW 50012, 'A valid active customer account is required.', 1;
    IF NOT EXISTS (SELECT 1 FROM Addresses WHERE AddressID=@AddressID AND UserID=@CustomerID)
        THROW 50013, 'The selected delivery address is not available.', 1;

    DECLARE @VendorID INT, @Price DECIMAL(18,2), @DiscountPercent DECIMAL(5,2),
            @StockQuantity INT, @DiscountAmount DECIMAL(18,2), @SubTotal DECIMAL(18,2),
            @ShippingCost DECIMAL(18,2)=5.00, @TaxAmount DECIMAL(18,2),
            @TotalAmount DECIMAL(18,2), @OrderID INT;
    BEGIN TRY
        BEGIN TRANSACTION;
        SELECT @VendorID=p.VendorID, @Price=p.Price, @DiscountPercent=p.DiscountPercent,
               @StockQuantity=p.StockQuantity
        FROM Products p WITH (UPDLOCK, HOLDLOCK)
        INNER JOIN Users vendorUser ON vendorUser.UserID=p.VendorID
        INNER JOIN VendorProfiles vp ON vp.UserID=p.VendorID
        WHERE p.ProductID=@ProductID AND p.IsActive=1 AND vendorUser.IsActive=1
          AND vendorUser.UserType='Vendor' AND vp.ApprovalStatus='Approved';
        IF @VendorID IS NULL THROW 50014, 'This product is no longer publicly available.', 1;
        IF @StockQuantity < @Quantity THROW 50015, 'There is not enough stock for the requested quantity.', 1;

        SET @DiscountAmount=ROUND((@Price*@DiscountPercent/100)*@Quantity,2);
        SET @SubTotal=ROUND((@Price*@Quantity)-@DiscountAmount,2);
        SET @TaxAmount=ROUND(@SubTotal*0.10,2);
        SET @TotalAmount=@SubTotal+@ShippingCost+@TaxAmount;

        INSERT INTO Orders (CustomerID,AddressID,PaymentMethod,SubTotal,ShippingCost,TaxAmount,DiscountAmount,TotalAmount,Notes)
        VALUES (@CustomerID,@AddressID,@PaymentMethod,@SubTotal,@ShippingCost,@TaxAmount,0,@TotalAmount,@Notes);
        SET @OrderID=SCOPE_IDENTITY();

        INSERT INTO OrderItems (OrderID,ProductID,VendorID,Quantity,UnitPrice,DiscountAmount,TotalPrice)
        VALUES (@OrderID,@ProductID,@VendorID,@Quantity,@Price,@DiscountAmount,@SubTotal);

        UPDATE Products SET StockQuantity=StockQuantity-@Quantity, ModifiedDate=GETDATE()
        WHERE ProductID=@ProductID AND StockQuantity>=@Quantity;
        IF @@ROWCOUNT=0 THROW 50015, 'There is not enough stock for the requested quantity.', 1;

        INSERT INTO OrderStatusHistory (OrderID,PreviousStatus,NewStatus,ChangedBy,Notes)
        VALUES (@OrderID,NULL,'Pending',@CustomerID,'Buy Now order created');
        COMMIT TRANSACTION;
        SELECT @OrderID AS OrderID;
    END TRY
    BEGIN CATCH
        IF XACT_STATE()<>0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END;
GO

