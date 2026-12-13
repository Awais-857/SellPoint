-- Customer order cancellation safety fix
-- Run this script against an existing SellPoint database before deploying the API change.
-- Cancellation is restricted to the owning customer and Pending/Confirmed orders.

CREATE OR ALTER PROCEDURE sp_CancelCustomerOrder
    @OrderID INT,
    @CustomerID INT
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @PreviousStatus NVARCHAR(20);

    BEGIN TRY
        BEGIN TRANSACTION;

        SELECT @PreviousStatus = OrderStatus
        FROM Orders WITH (UPDLOCK, HOLDLOCK)
        WHERE OrderID = @OrderID AND CustomerID = @CustomerID;

        IF @PreviousStatus IS NULL OR @PreviousStatus NOT IN ('Pending', 'Confirmed')
        BEGIN
            ROLLBACK TRANSACTION;
            SELECT 0 AS RowsAffected;
            RETURN;
        END;

        UPDATE Orders
        SET OrderStatus = 'Cancelled', ModifiedDate = GETDATE()
        WHERE OrderID = @OrderID
          AND CustomerID = @CustomerID
          AND OrderStatus = @PreviousStatus;

        IF @@ROWCOUNT <> 1
        BEGIN
            ROLLBACK TRANSACTION;
            SELECT 0 AS RowsAffected;
            RETURN;
        END;

        INSERT INTO OrderStatusHistory (OrderID, PreviousStatus, NewStatus, ChangedBy, Notes)
        VALUES (@OrderID, @PreviousStatus, 'Cancelled', @CustomerID, 'Order cancelled by customer');

        COMMIT TRANSACTION;
        SELECT 1 AS RowsAffected;
    END TRY
    BEGIN CATCH
        IF XACT_STATE() <> 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END;
GO
