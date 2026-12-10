/*
 SellPoint PR #21 - targeted checkout/order correctness update.
 Run this script against the existing SellPoint database.
 It only alters the order stored procedure; it does not recreate tables,
 delete rows, or modify existing orders.
*/
CREATE OR ALTER PROCEDURE sp_CreateOrder
    @CustomerID INT,
    @AddressID INT,
    @PaymentMethod NVARCHAR(50),
    @SubTotal DECIMAL(18,2),
    @ShippingCost DECIMAL(18,2),
    @TaxAmount DECIMAL(18,2),
    @DiscountAmount DECIMAL(18,2),
    @TotalAmount DECIMAL(18,2),
    @Notes NVARCHAR(500) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    IF @PaymentMethod <> 'CashOnDelivery'
        THROW 50020, 'API checkout currently supports Cash on Delivery only.', 1;

    IF NOT EXISTS (
        SELECT 1 FROM Users
        WHERE UserID = @CustomerID AND UserType = 'Customer' AND IsActive = 1
    )
        THROW 50021, 'An active Customer account is required to place an order.', 1;

    IF NOT EXISTS (
        SELECT 1 FROM Addresses
        WHERE AddressID = @AddressID AND UserID = @CustomerID
    )
        THROW 50022, 'The selected delivery address is not available in your account.', 1;

    IF @SubTotal < 0 OR @ShippingCost < 0 OR @TaxAmount < 0 OR @DiscountAmount < 0
       OR @TotalAmount < 0
       OR ABS(@TotalAmount - (@SubTotal + @ShippingCost + @TaxAmount - @DiscountAmount)) > 0.01
        THROW 50023, 'The order totals are invalid.', 1;

    INSERT INTO Orders (CustomerID, AddressID, PaymentMethod, SubTotal, ShippingCost, TaxAmount, DiscountAmount, TotalAmount, Notes)
    VALUES (@CustomerID, @AddressID, 'CashOnDelivery', @SubTotal, @ShippingCost, @TaxAmount, @DiscountAmount, @TotalAmount, @Notes);

    DECLARE @OrderID INT = SCOPE_IDENTITY();

    INSERT INTO OrderStatusHistory (OrderID, PreviousStatus, NewStatus, ChangedBy, Notes)
    VALUES (@OrderID, NULL, 'Pending', @CustomerID, 'Order created');

    SELECT @OrderID AS OrderID;
END;
GO
