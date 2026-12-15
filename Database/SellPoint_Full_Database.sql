-- =============================================================
-- SellPoint Full Database Script
--
-- Author: Awais Iqbal
-- Environment: Microsoft SQL Server
--
-- Contents:
--  - Schema: Users, Vendors, Customers, Admins, Categories, Products, Orders, Payments
--  - Supporting tables: Addresses, ShoppingCart, WishlistItems, Reviews, LoginHistory, PasswordResetHistory
--  - Reporting & admin stored procedures and indexes
--  - Order flow and dispute management additions
--
-- Run instructions (recommended):
--  1) Open in SQL Server Management Studio (SSMS) or run with `sqlcmd`.
--  2) The script drops and creates a database named `SellPoint_db`.
--     If you want to keep an existing DB, edit the database name or comment out
--     the initial DROP/CREATE block.
--  3) Execute the script as a single batch. `GO` separators are used where
--     appropriate — keep them intact.
--
-- =============================================================

-- Drop database if exists (for fresh start)
IF EXISTS (SELECT name FROM sys.databases WHERE name = 'SellPoint_db')
BEGIN
    ALTER DATABASE SellPoint_db SET SINGLE_USER WITH ROLLBACK IMMEDIATE;
    DROP DATABASE SellPoint_db;
END
GO

-- Create database
CREATE DATABASE SellPoint_db;
GO

USE SellPoint_db;
GO

-- =============================================
-- TABLES
-- =============================================

-- Users Table (Enhanced)
CREATE TABLE Users (
    UserID INT IDENTITY(1,1) PRIMARY KEY,
    FirstName NVARCHAR(50) NOT NULL,
    LastName NVARCHAR(50) NOT NULL,
    Email NVARCHAR(100) NOT NULL UNIQUE,
    Username NVARCHAR(50) NOT NULL UNIQUE,
    PasswordHash NVARCHAR(255) NOT NULL,
    PhoneNumber NVARCHAR(20),
    DateOfBirth DATE,
    UserType NVARCHAR(20) DEFAULT 'Customer', -- 'Customer', 'Vendor', 'Admin'
    IsActive BIT DEFAULT 1,
    IsEmailVerified BIT DEFAULT 1,
    EmailVerificationToken NVARCHAR(100),
    PasswordResetToken NVARCHAR(100),
    PasswordResetTokenExpiry DATETIME,
    LastLoginDate DATETIME,
    FailedLoginAttempts INT DEFAULT 0,
    IsLocked BIT DEFAULT 0,
    CreatedDate DATETIME DEFAULT GETDATE(),
    ModifiedDate DATETIME DEFAULT GETDATE()
);
GO

-- VendorProfiles Table
CREATE TABLE VendorProfiles (
    VendorProfileID INT IDENTITY(1,1) PRIMARY KEY,
    UserID INT NOT NULL,
    BusinessName NVARCHAR(100) NOT NULL,
    TaxID NVARCHAR(50) NULL,
    BusinessPhone NVARCHAR(20),
    BusinessEmail NVARCHAR(100),
    Website NVARCHAR(100),
    BusinessDescription NVARCHAR(500),
    ApprovalStatus NVARCHAR(20) DEFAULT 'Pending', -- 'Pending', 'Approved', 'Rejected', 'Suspended'
    ApprovedBy INT NULL,
    ApprovedDate DATETIME,
    RejectionReason NVARCHAR(255),
    CreatedDate DATETIME DEFAULT GETDATE(),
    ModifiedDate DATETIME DEFAULT GETDATE(),
    CONSTRAINT FK_VendorProfiles_Users FOREIGN KEY (UserID) REFERENCES Users(UserID) ON DELETE CASCADE,
    CONSTRAINT UQ_VendorProfiles_UserID UNIQUE (UserID)
);
GO

-- CustomerProfiles Table
CREATE TABLE CustomerProfiles (
    CustomerProfileID INT IDENTITY(1,1) PRIMARY KEY,
    UserID INT NOT NULL,
    LoyaltyPoints INT DEFAULT 0,
    CreatedDate DATETIME DEFAULT GETDATE(),
    ModifiedDate DATETIME DEFAULT GETDATE(),
    CONSTRAINT FK_CustomerProfiles_Users FOREIGN KEY (UserID) REFERENCES Users(UserID) ON DELETE CASCADE,
    CONSTRAINT UQ_CustomerProfiles_UserID UNIQUE (UserID)
);
GO

-- AdminProfiles Table
CREATE TABLE AdminProfiles (
    AdminProfileID INT IDENTITY(1,1) PRIMARY KEY,
    UserID INT NOT NULL,
    Department NVARCHAR(100),
    JobTitle NVARCHAR(100),
    Permissions NVARCHAR(MAX) DEFAULT '["manage_vendors","manage_categories","view_reports","manage_orders"]',
    CreatedDate DATETIME DEFAULT GETDATE(),
    ModifiedDate DATETIME DEFAULT GETDATE(),
    CONSTRAINT FK_AdminProfiles_Users FOREIGN KEY (UserID) REFERENCES Users(UserID) ON DELETE CASCADE,
    CONSTRAINT UQ_AdminProfiles_UserID UNIQUE (UserID)
);
GO

-- =============================================
-- NEW TABLES FOR FULL PROJECT
-- =============================================

-- Categories Table
CREATE TABLE Categories (
    CategoryID INT IDENTITY(1,1) PRIMARY KEY,
    CategoryName NVARCHAR(100) NOT NULL UNIQUE,
    Description NVARCHAR(500),
    ParentCategoryID INT NULL,
    ImageUrl NVARCHAR(255),
    IsActive BIT DEFAULT 1,
    CreatedDate DATETIME DEFAULT GETDATE(),
    ModifiedDate DATETIME DEFAULT GETDATE(),
    CONSTRAINT FK_Categories_Parent FOREIGN KEY (ParentCategoryID) REFERENCES Categories(CategoryID)
);
GO

-- Products Table
CREATE TABLE Products (
    ProductID INT IDENTITY(1,1) PRIMARY KEY,
    VendorID INT NOT NULL,
    CategoryID INT NOT NULL,
    ProductName NVARCHAR(200) NOT NULL,
    Description NVARCHAR(MAX),
    Price DECIMAL(18,2) NOT NULL,
    StockQuantity INT NOT NULL DEFAULT 0,
    DiscountPercent DECIMAL(5,2) DEFAULT 0,
    SKU NVARCHAR(50) UNIQUE,
    ImageUrl NVARCHAR(255),
    IsActive BIT DEFAULT 1,
    CreatedDate DATETIME DEFAULT GETDATE(),
    ModifiedDate DATETIME DEFAULT GETDATE(),
    CONSTRAINT FK_Products_Vendor FOREIGN KEY (VendorID) REFERENCES Users(UserID),
    CONSTRAINT FK_Products_Category FOREIGN KEY (CategoryID) REFERENCES Categories(CategoryID),
    CONSTRAINT CHK_Price CHECK (Price >= 0),
    CONSTRAINT CHK_Stock CHECK (StockQuantity >= 0),
    CONSTRAINT CHK_Discount CHECK (DiscountPercent >= 0 AND DiscountPercent <= 100)
);
GO

-- ProductImages Table (Multiple images per product)
CREATE TABLE ProductImages (
    ImageID INT IDENTITY(1,1) PRIMARY KEY,
    ProductID INT NOT NULL,
    ImageUrl NVARCHAR(255) NOT NULL,
    IsPrimary BIT DEFAULT 0,
    DisplayOrder INT DEFAULT 0,
    CONSTRAINT FK_ProductImages_Product FOREIGN KEY (ProductID) REFERENCES Products(ProductID) ON DELETE CASCADE
);
GO

-- ShoppingCart Table
CREATE TABLE ShoppingCart (
    CartID INT IDENTITY(1,1) PRIMARY KEY,
    CustomerID INT NOT NULL,
    ProductID INT NOT NULL,
    Quantity INT NOT NULL DEFAULT 1,
    AddedDate DATETIME DEFAULT GETDATE(),
    CONSTRAINT FK_Cart_Customer FOREIGN KEY (CustomerID) REFERENCES Users(UserID) ON DELETE CASCADE,
    CONSTRAINT FK_Cart_Product FOREIGN KEY (ProductID) REFERENCES Products(ProductID),
    CONSTRAINT CHK_CartQuantity CHECK (Quantity > 0)
);
GO

-- WishlistItems Table (Customer saved products)
CREATE TABLE WishlistItems (
    WishlistItemID INT IDENTITY(1,1) PRIMARY KEY,
    CustomerID INT NOT NULL,
    ProductID INT NOT NULL,
    AddedDate DATETIME NOT NULL DEFAULT GETDATE(),
    CONSTRAINT FK_WishlistItems_Customer FOREIGN KEY (CustomerID) REFERENCES Users(UserID) ON DELETE CASCADE,
    CONSTRAINT FK_WishlistItems_Product FOREIGN KEY (ProductID) REFERENCES Products(ProductID) ON DELETE CASCADE,
    CONSTRAINT UQ_WishlistItems_Customer_Product UNIQUE (CustomerID, ProductID)
);
GO

-- Addresses Table (Customer shipping addresses)
CREATE TABLE Addresses (
    AddressID INT IDENTITY(1,1) PRIMARY KEY,
    UserID INT NOT NULL,
    AddressLine1 NVARCHAR(255) NOT NULL,
    AddressLine2 NVARCHAR(255),
    City NVARCHAR(100) NOT NULL,
    State NVARCHAR(100) NOT NULL,
    ZipCode NVARCHAR(20) NOT NULL,
    Country NVARCHAR(100) DEFAULT 'Pakistan',
    IsDefault BIT DEFAULT 0,
    CreatedDate DATETIME DEFAULT GETDATE(),
    CONSTRAINT FK_Addresses_Users FOREIGN KEY (UserID) REFERENCES Users(UserID) ON DELETE CASCADE
);
GO

-- Orders Table
CREATE TABLE Orders (
    OrderID INT IDENTITY(1,1) PRIMARY KEY,
    CustomerID INT NOT NULL,
    AddressID INT NOT NULL,
    OrderDate DATETIME DEFAULT GETDATE(),
    OrderStatus NVARCHAR(20) DEFAULT 'Pending', -- 'Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled', 'Refunded'
    PaymentStatus NVARCHAR(20) DEFAULT 'Pending', -- 'Pending', 'Paid', 'Failed', 'Refunded'
    PaymentMethod NVARCHAR(50), -- 'CreditCard', 'DebitCard', 'CashOnDelivery', 'BankTransfer'
    SubTotal DECIMAL(18,2) NOT NULL,
    ShippingCost DECIMAL(18,2) DEFAULT 0,
    TaxAmount DECIMAL(18,2) DEFAULT 0,
    DiscountAmount DECIMAL(18,2) DEFAULT 0,
    TotalAmount DECIMAL(18,2) NOT NULL,
    TrackingNumber NVARCHAR(100),
    Notes NVARCHAR(500),
    EstimatedDeliveryDate DATE NULL,
    CreatedDate DATETIME DEFAULT GETDATE(),
    ModifiedDate DATETIME DEFAULT GETDATE(),
    CONSTRAINT FK_Orders_Customer FOREIGN KEY (CustomerID) REFERENCES Users(UserID),
    CONSTRAINT FK_Orders_Address FOREIGN KEY (AddressID) REFERENCES Addresses(AddressID),
    CONSTRAINT CHK_SubTotal CHECK (SubTotal >= 0),
    CONSTRAINT CHK_Total CHECK (TotalAmount >= 0)
);
GO

-- OrderItems Table
CREATE TABLE OrderItems (
    OrderItemID INT IDENTITY(1,1) PRIMARY KEY,
    OrderID INT NOT NULL,
    ProductID INT NOT NULL,
    VendorID INT NOT NULL,
    Quantity INT NOT NULL,
    UnitPrice DECIMAL(18,2) NOT NULL,
    DiscountAmount DECIMAL(18,2) DEFAULT 0,
    TotalPrice DECIMAL(18,2) NOT NULL,
    ItemStatus NVARCHAR(20) DEFAULT 'Pending', -- 'Pending', 'Shipped', 'Delivered', 'Returned'
    CONSTRAINT FK_OrderItems_Order FOREIGN KEY (OrderID) REFERENCES Orders(OrderID) ON DELETE CASCADE,
    CONSTRAINT FK_OrderItems_Product FOREIGN KEY (ProductID) REFERENCES Products(ProductID),
    CONSTRAINT FK_OrderItems_Vendor FOREIGN KEY (VendorID) REFERENCES Users(UserID),
    CONSTRAINT CHK_OrderItemQuantity CHECK (Quantity > 0),
    CONSTRAINT CHK_UnitPrice CHECK (UnitPrice >= 0)
);
GO

-- Payments Table
CREATE TABLE Payments (
    PaymentID INT IDENTITY(1,1) PRIMARY KEY,
    OrderID INT NOT NULL,
    PaymentMethod NVARCHAR(50) NOT NULL,
    TransactionID NVARCHAR(100),
    Amount DECIMAL(18,2) NOT NULL,
    PaymentStatus NVARCHAR(20) DEFAULT 'Pending', -- 'Pending', 'Completed', 'Failed', 'Refunded'
    PaymentDate DATETIME,
    FailureReason NVARCHAR(255),
    CreatedDate DATETIME DEFAULT GETDATE(),
    CONSTRAINT FK_Payments_Order FOREIGN KEY (OrderID) REFERENCES Orders(OrderID)
);
GO

-- Reviews Table
CREATE TABLE Reviews (
    ReviewID INT IDENTITY(1,1) PRIMARY KEY,
    ProductID INT NOT NULL,
    CustomerID INT NOT NULL,
    OrderItemID INT NOT NULL,
    Rating INT NOT NULL, -- 1-5
    Comment NVARCHAR(MAX),
    IsApproved BIT NOT NULL CONSTRAINT DF_Reviews_IsApproved DEFAULT 0,
    ReviewStatus NVARCHAR(20) NOT NULL CONSTRAINT DF_Reviews_ReviewStatus DEFAULT 'Pending',
    ModerationReason NVARCHAR(500) NULL,
    CreatedDate DATETIME DEFAULT GETDATE(),
    CONSTRAINT FK_Reviews_Product FOREIGN KEY (ProductID) REFERENCES Products(ProductID),
    CONSTRAINT FK_Reviews_Customer FOREIGN KEY (CustomerID) REFERENCES Users(UserID),
    CONSTRAINT FK_Reviews_OrderItem FOREIGN KEY (OrderItemID) REFERENCES OrderItems(OrderItemID),
    CONSTRAINT CHK_Rating CHECK (Rating >= 1 AND Rating <= 5),
    CONSTRAINT CHK_Reviews_ReviewStatus CHECK (ReviewStatus IN ('Pending', 'Approved', 'Rejected', 'Removed'))
);
GO

-- Password Reset History Table
CREATE TABLE PasswordResetHistory (
    ResetID INT IDENTITY(1,1) PRIMARY KEY,
    UserID INT NOT NULL,
    ResetToken NVARCHAR(100),
    RequestedDate DATETIME DEFAULT GETDATE(),
    IsUsed BIT DEFAULT 0,
    UsedDate DATETIME,
    ExpiryDate DATETIME,
    CONSTRAINT FK_PasswordResetHistory_Users FOREIGN KEY (UserID) REFERENCES Users(UserID) ON DELETE CASCADE
);
GO

-- Login History Table
CREATE TABLE LoginHistory (
    LoginID INT IDENTITY(1,1) PRIMARY KEY,
    UserID INT NOT NULL,
    LoginTime DATETIME DEFAULT GETDATE(),
    IPAddress NVARCHAR(50),
    UserAgent NVARCHAR(255),
    LoginStatus NVARCHAR(20), -- 'Success', 'Failed', 'Attempt'
    CONSTRAINT FK_LoginHistory_Users FOREIGN KEY (UserID) REFERENCES Users(UserID) ON DELETE CASCADE
);
GO

-- OrderStatusHistory Table (Track order status changes)
CREATE TABLE OrderStatusHistory (
    StatusHistoryID INT IDENTITY(1,1) PRIMARY KEY,
    OrderID INT NOT NULL,
    PreviousStatus NVARCHAR(20),
    NewStatus NVARCHAR(20),
    ChangedBy INT, -- UserID who changed it
    ChangeDate DATETIME DEFAULT GETDATE(),
    Notes NVARCHAR(255),
    CONSTRAINT FK_OrderStatusHistory_Order FOREIGN KEY (OrderID) REFERENCES Orders(OrderID) ON DELETE CASCADE
);
GO

-- =============================================
-- INDEXES
-- =============================================
-- Enforce one review per purchased order item, including concurrent submissions.
CREATE UNIQUE INDEX UX_Reviews_OrderItemID ON Reviews(OrderItemID);
CREATE INDEX IX_Users_Email ON Users(Email);
CREATE INDEX IX_Users_Username ON Users(Username);
CREATE INDEX IX_Users_UserType ON Users(UserType);
CREATE INDEX IX_Users_PasswordResetToken ON Users(PasswordResetToken);
CREATE INDEX IX_VendorProfiles_ApprovalStatus ON VendorProfiles(ApprovalStatus);
CREATE INDEX IX_VendorProfiles_BusinessName ON VendorProfiles(BusinessName);
CREATE INDEX IX_PasswordResetHistory_Token ON PasswordResetHistory(ResetToken);
CREATE INDEX IX_Categories_Parent ON Categories(ParentCategoryID);
CREATE INDEX IX_Products_Vendor ON Products(VendorID);
CREATE INDEX IX_Products_Category ON Products(CategoryID);
CREATE INDEX IX_Products_Active ON Products(IsActive);
CREATE INDEX IX_Products_Price_Active ON Products(Price, IsActive);
CREATE INDEX IX_ShoppingCart_Customer ON ShoppingCart(CustomerID);
CREATE INDEX IX_Orders_Customer ON Orders(CustomerID);
CREATE INDEX IX_Orders_Status ON Orders(OrderStatus);
CREATE INDEX IX_Orders_Date ON Orders(OrderDate);
CREATE INDEX IX_OrderItems_Order ON OrderItems(OrderID);
CREATE INDEX IX_OrderItems_Vendor ON OrderItems(VendorID);
CREATE INDEX IX_Reviews_Product ON Reviews(ProductID);
CREATE INDEX IX_Reviews_Customer ON Reviews(CustomerID);
CREATE INDEX IX_Payments_Order ON Payments(OrderID);
GO

-- =============================================
-- STORED PROCEDURES - AUTH & USER MANAGEMENT
-- =============================================

-- SP: Check User Exists
CREATE PROCEDURE sp_CheckUserExists
    @Username NVARCHAR(50) = NULL,
    @Email NVARCHAR(100) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    SELECT 
        CASE WHEN EXISTS (SELECT 1 FROM Users WHERE Username = @Username) THEN 1 ELSE 0 END AS UsernameExists,
        CASE WHEN EXISTS (SELECT 1 FROM Users WHERE Email = @Email) THEN 1 ELSE 0 END AS EmailExists;
END;
GO

-- SP: Validate User Login
CREATE PROCEDURE sp_ValidateUserLogin
    @UsernameOrEmail NVARCHAR(100),
    @IPAddress NVARCHAR(50) = NULL,
    @UserAgent NVARCHAR(255) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    SELECT 
        UserID, FirstName, LastName, Email, Username, 
        PasswordHash, UserType, IsEmailVerified, IsActive,
        FailedLoginAttempts, IsLocked
    FROM Users 
    WHERE (Username = @UsernameOrEmail OR Email = @UsernameOrEmail);

    IF @@ROWCOUNT > 0
    BEGIN
        INSERT INTO LoginHistory (UserID, IPAddress, UserAgent, LoginStatus)
        SELECT UserID, @IPAddress, @UserAgent, 'Attempt'
        FROM Users 
        WHERE (Username = @UsernameOrEmail OR Email = @UsernameOrEmail);
    END
END;
GO

-- SP: Register User
CREATE PROCEDURE sp_RegisterUser
    @FirstName NVARCHAR(50),
    @LastName NVARCHAR(50),
    @Email NVARCHAR(100),
    @Username NVARCHAR(50),
    @PasswordHash NVARCHAR(255),
    @PhoneNumber NVARCHAR(20) = NULL,
    @DateOfBirth DATE = NULL,
    @UserType NVARCHAR(20) = 'Customer'
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        BEGIN TRANSACTION;
        INSERT INTO Users (FirstName, LastName, Email, Username, PasswordHash, PhoneNumber, DateOfBirth, UserType, IsEmailVerified)
        VALUES (@FirstName, @LastName, @Email, @Username, @PasswordHash, @PhoneNumber, @DateOfBirth, @UserType, 1);
        SELECT SCOPE_IDENTITY() AS UserID;
        COMMIT TRANSACTION;
    END TRY
    BEGIN CATCH
        ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END;
GO

-- SP: Create Vendor Profile
CREATE PROCEDURE sp_CreateVendorProfile
    @UserID INT,
    @BusinessName NVARCHAR(100),
    @TaxID NVARCHAR(50),
    @BusinessPhone NVARCHAR(20) = NULL,
    @BusinessEmail NVARCHAR(100) = NULL,
    @Website NVARCHAR(100) = NULL,
    @BusinessDescription NVARCHAR(500) = NULL,
    @ApprovalStatus NVARCHAR(20) = 'Pending'
AS
BEGIN
    SET NOCOUNT ON;

    INSERT INTO VendorProfiles
        (UserID, BusinessName, TaxID, BusinessPhone, BusinessEmail,
         Website, BusinessDescription, ApprovalStatus)
    VALUES
        (@UserID, @BusinessName, @TaxID, @BusinessPhone, @BusinessEmail,
         @Website, @BusinessDescription, @ApprovalStatus);

    SELECT SCOPE_IDENTITY() AS VendorProfileID;
END;
GO

-- SP: Create Customer Profile
CREATE PROCEDURE sp_CreateCustomerProfile
    @UserID INT
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        BEGIN TRANSACTION;
        INSERT INTO CustomerProfiles (UserID) VALUES (@UserID);
        SELECT SCOPE_IDENTITY() AS CustomerProfileID;
        COMMIT TRANSACTION;
    END TRY
    BEGIN CATCH
        ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END;
GO

-- SP: Create Admin Profile
CREATE PROCEDURE sp_CreateAdminProfile
    @UserID INT,
    @Department NVARCHAR(100) = NULL,
    @JobTitle NVARCHAR(100) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        BEGIN TRANSACTION;
        UPDATE Users SET UserType = 'Admin' WHERE UserID = @UserID;
        INSERT INTO AdminProfiles (UserID, Department, JobTitle)
        VALUES (@UserID, @Department, @JobTitle);
        SELECT SCOPE_IDENTITY() AS AdminProfileID;
        COMMIT TRANSACTION;
    END TRY
    BEGIN CATCH
        ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END;
GO

-- SP: Update Login Success
CREATE PROCEDURE sp_UpdateLoginSuccess
    @UserID INT,
    @IPAddress NVARCHAR(50) = NULL,
    @UserAgent NVARCHAR(255) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    UPDATE Users 
    SET FailedLoginAttempts = 0, LastLoginDate = GETDATE(), ModifiedDate = GETDATE()
    WHERE UserID = @UserID;
    INSERT INTO LoginHistory (UserID, IPAddress, UserAgent, LoginStatus)
    VALUES (@UserID, @IPAddress, @UserAgent, 'Success');
END;
GO

-- SP: Update Login Failure
CREATE PROCEDURE sp_UpdateLoginFailure
    @UsernameOrEmail NVARCHAR(100),
    @IPAddress NVARCHAR(50) = NULL,
    @UserAgent NVARCHAR(255) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @UserID INT;
    SELECT @UserID = UserID FROM Users WHERE Username = @UsernameOrEmail OR Email = @UsernameOrEmail;
    IF @UserID IS NOT NULL
    BEGIN
        UPDATE Users 
        SET FailedLoginAttempts = FailedLoginAttempts + 1, ModifiedDate = GETDATE()
        WHERE UserID = @UserID;
        IF (SELECT FailedLoginAttempts FROM Users WHERE UserID = @UserID) >= 5
        BEGIN
            UPDATE Users SET IsLocked = 1 WHERE UserID = @UserID;
        END
        INSERT INTO LoginHistory (UserID, IPAddress, UserAgent, LoginStatus)
        VALUES (@UserID, @IPAddress, @UserAgent, 'Failed');
    END
END;
GO

-- SP: Request Password Reset
CREATE PROCEDURE sp_RequestPasswordReset
    @Email NVARCHAR(100),
    @ResetToken NVARCHAR(100),
    @ExpiryHours INT = 24
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @UserID INT;
    SELECT @UserID = UserID FROM Users WHERE Email = @Email AND IsActive = 1;
    IF @UserID IS NOT NULL
    BEGIN
        BEGIN TRY
            BEGIN TRANSACTION;
            UPDATE Users 
            SET PasswordResetToken = @ResetToken, PasswordResetTokenExpiry = DATEADD(HOUR, @ExpiryHours, GETDATE())
            WHERE UserID = @UserID;
            INSERT INTO PasswordResetHistory (UserID, ResetToken, ExpiryDate)
            VALUES (@UserID, @ResetToken, DATEADD(HOUR, @ExpiryHours, GETDATE()));
            COMMIT TRANSACTION;
            SELECT @UserID AS UserID;
        END TRY
        BEGIN CATCH
            ROLLBACK TRANSACTION;
            THROW;
        END CATCH
    END
    ELSE
    BEGIN
        SELECT NULL AS UserID;
    END
END;
GO

-- SP: Validate Reset Token
CREATE PROCEDURE sp_ValidateResetToken
    @ResetToken NVARCHAR(100)
AS
BEGIN
    SET NOCOUNT ON;
    SELECT u.UserID, u.Email, u.Username, u.PasswordResetTokenExpiry
    FROM Users u
    WHERE u.PasswordResetToken = @ResetToken AND u.PasswordResetTokenExpiry > GETDATE() AND u.IsActive = 1;
END;
GO

-- SP: Reset Password
CREATE PROCEDURE sp_ResetPassword
    @ResetToken NVARCHAR(100),
    @NewPasswordHash NVARCHAR(255)
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @UserID INT;
    SELECT @UserID = UserID FROM Users WHERE PasswordResetToken = @ResetToken AND PasswordResetTokenExpiry > GETDATE() AND IsActive = 1;
    IF @UserID IS NOT NULL
    BEGIN
        BEGIN TRY
            BEGIN TRANSACTION;
            UPDATE Users 
            SET PasswordHash = @NewPasswordHash, PasswordResetToken = NULL, PasswordResetTokenExpiry = NULL,
                FailedLoginAttempts = 0, IsLocked = 0, ModifiedDate = GETDATE()
            WHERE UserID = @UserID;
            UPDATE PasswordResetHistory SET IsUsed = 1, UsedDate = GETDATE() WHERE ResetToken = @ResetToken;
            COMMIT TRANSACTION;
            SELECT @UserID AS UserID;
        END TRY
        BEGIN CATCH
            ROLLBACK TRANSACTION;
            THROW;
        END CATCH
    END
    ELSE
    BEGIN
        SELECT NULL AS UserID;
    END
END;
GO

-- SP: Get User Profile
CREATE PROCEDURE sp_GetUserProfile
    @UserID INT
AS
BEGIN
    SET NOCOUNT ON;
    SELECT 
        u.UserID, u.FirstName, u.LastName, u.Email, u.Username,
        u.PhoneNumber, u.DateOfBirth, u.UserType, u.IsEmailVerified, u.IsActive,
        u.FailedLoginAttempts, u.IsLocked,
        cp.LoyaltyPoints,
        vp.BusinessName, vp.TaxID, vp.BusinessPhone, vp.BusinessEmail,
        vp.Website, vp.BusinessDescription, vp.ApprovalStatus,
        ap.Department, ap.JobTitle, ap.Permissions
    FROM Users u
    LEFT JOIN CustomerProfiles cp ON u.UserID = cp.UserID
    LEFT JOIN VendorProfiles vp ON u.UserID = vp.UserID
    LEFT JOIN AdminProfiles ap ON u.UserID = ap.UserID
    WHERE u.UserID = @UserID;
END;
GO

-- =============================================
-- STORED PROCEDURES - ADMIN
-- =============================================

-- SP: Get Pending Vendors
CREATE PROCEDURE sp_GetPendingVendors
AS
BEGIN
    SET NOCOUNT ON;
    SELECT 
        u.UserID,
        vp.BusinessName,
        CONCAT(u.FirstName, ' ', u.LastName) AS OwnerName,
        u.Email,
        vp.TaxID,
        vp.BusinessPhone,
        u.CreatedDate AS RegisteredDate,
        vp.ApprovalStatus
    FROM Users u
    INNER JOIN VendorProfiles vp ON u.UserID = vp.UserID
    WHERE vp.ApprovalStatus = 'Pending' AND u.IsActive = 1
    ORDER BY u.CreatedDate DESC;
END;
GO

-- SP: Update Vendor Approval
CREATE PROCEDURE sp_UpdateVendorApproval
    @UserID INT,
    @ApprovedBy INT,
    @Status NVARCHAR(20), -- 'Approved', 'Rejected', 'Suspended'
    @RejectionReason NVARCHAR(255) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        BEGIN TRANSACTION;
        UPDATE VendorProfiles 
        SET ApprovalStatus = @Status, ApprovedBy = @ApprovedBy, ApprovedDate = GETDATE(), 
            RejectionReason = @RejectionReason, ModifiedDate = GETDATE()
        WHERE UserID = @UserID;

        IF @Status = 'Approved'
        BEGIN
            UPDATE Users SET UserType = 'Vendor', ModifiedDate = GETDATE() WHERE UserID = @UserID;
        END

        SELECT @@ROWCOUNT AS RowsAffected;
        COMMIT TRANSACTION;
    END TRY
    BEGIN CATCH
        ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END;
GO

-- SP: Get All Vendors (for admin)
CREATE PROCEDURE sp_GetAllVendors
    @Status NVARCHAR(20) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    SELECT 
        u.UserID,
        vp.BusinessName,
        CONCAT(u.FirstName, ' ', u.LastName) AS OwnerName,
        u.Email,
        vp.TaxID,
        vp.BusinessPhone,
        vp.ApprovalStatus,
        vp.ApprovedDate,
        vp.RejectionReason,
        u.CreatedDate AS RegisteredDate,
        u.IsActive
    FROM Users u
    INNER JOIN VendorProfiles vp ON u.UserID = vp.UserID
    WHERE (@Status IS NULL OR vp.ApprovalStatus = @Status)
    ORDER BY u.CreatedDate DESC;
END;
GO

-- SP: Toggle User Status (for vendor suspension/activation)
CREATE PROCEDURE sp_ToggleUserStatus
    @UserID INT,
    @IsActive BIT
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        UPDATE Users 
        SET IsActive = @IsActive, 
            ModifiedDate = GETDATE() 
        WHERE UserID = @UserID;
        
        SELECT @@ROWCOUNT AS RowsAffected;
    END TRY
    BEGIN CATCH
        SELECT 0 AS RowsAffected;
        THROW;
    END CATCH
END;
GO

-- =============================================
-- STORED PROCEDURES - CATEGORIES
-- =============================================

-- SP: Create Category
CREATE PROCEDURE sp_CreateCategory
    @CategoryName NVARCHAR(100),
    @Description NVARCHAR(500) = NULL,
    @ParentCategoryID INT = NULL,
    @ImageUrl NVARCHAR(255) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    IF @ParentCategoryID IS NOT NULL
       AND NOT EXISTS (
            SELECT 1 FROM Categories
            WHERE CategoryID = @ParentCategoryID AND IsActive = 1
       )
    BEGIN
        THROW 51001, 'Parent category must exist and be active.', 1;
    END;

    INSERT INTO Categories
        (CategoryName, Description, ParentCategoryID, ImageUrl, IsActive, CreatedDate, ModifiedDate)
    VALUES
        (@CategoryName, @Description, @ParentCategoryID, @ImageUrl, 1, GETDATE(), GETDATE());

    SELECT CAST(SCOPE_IDENTITY() AS INT) AS CategoryID;
END;
GO

-- SP: Update Category
-- A NULL @IsActive preserves the current status when editing category details.
CREATE PROCEDURE sp_UpdateCategory
    @CategoryID INT,
    @CategoryName NVARCHAR(100),
    @Description NVARCHAR(500) = NULL,
    @ParentCategoryID INT = NULL,
    @ImageUrl NVARCHAR(255) = NULL,
    @IsActive BIT = NULL
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM Categories WHERE CategoryID = @CategoryID)
    BEGIN
        THROW 51004, 'Category not found.', 1;
    END;

    IF @ParentCategoryID IS NOT NULL
    BEGIN
        IF @ParentCategoryID = @CategoryID
        BEGIN
            THROW 51003, 'A category cannot be its own parent or one of its descendants.', 1;
        END;

        IF NOT EXISTS (
            SELECT 1 FROM Categories
            WHERE CategoryID = @ParentCategoryID AND IsActive = 1
        )
        BEGIN
            THROW 51001, 'Parent category must exist and be active.', 1;
        END;

        DECLARE @IsDescendant BIT = 0;

        ;WITH Descendants AS
        (
            SELECT CategoryID
            FROM Categories
            WHERE ParentCategoryID = @CategoryID

            UNION ALL

            SELECT child.CategoryID
            FROM Categories child
            INNER JOIN Descendants parent ON child.ParentCategoryID = parent.CategoryID
        )
        SELECT @IsDescendant = 1
        FROM Descendants
        WHERE CategoryID = @ParentCategoryID
        OPTION (MAXRECURSION 32767);

        IF @IsDescendant = 1
        BEGIN
            THROW 51003, 'A category cannot be its own parent or one of its descendants.', 1;
        END;
    END;

    IF @IsActive = 0
    BEGIN
        IF EXISTS (SELECT 1 FROM Products WHERE CategoryID = @CategoryID AND IsActive = 1)
        BEGIN
            THROW 51002, 'A category with active products cannot be deactivated.', 1;
        END;

        IF EXISTS (SELECT 1 FROM Categories WHERE ParentCategoryID = @CategoryID AND IsActive = 1)
        BEGIN
            THROW 51005, 'A category with active subcategories cannot be deactivated.', 1;
        END;
    END;

    UPDATE Categories
    SET CategoryName = @CategoryName,
        Description = @Description,
        ParentCategoryID = @ParentCategoryID,
        ImageUrl = @ImageUrl,
        IsActive = COALESCE(@IsActive, IsActive),
        ModifiedDate = GETDATE()
    WHERE CategoryID = @CategoryID;

    SELECT @@ROWCOUNT AS RowsAffected;
END;
GO

-- SP: Delete Category (soft delete by setting inactive)
CREATE PROCEDURE sp_DeleteCategory
    @CategoryID INT
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        BEGIN TRANSACTION;

        IF NOT EXISTS (
            SELECT 1 FROM Categories WITH (UPDLOCK, HOLDLOCK)
            WHERE CategoryID = @CategoryID
        )
        BEGIN
            THROW 51004, 'Category not found.', 1;
        END;

        IF EXISTS (SELECT 1 FROM Products WHERE CategoryID = @CategoryID AND IsActive = 1)
        BEGIN
            THROW 51002, 'A category with active products cannot be deactivated.', 1;
        END;

        IF EXISTS (SELECT 1 FROM Categories WHERE ParentCategoryID = @CategoryID AND IsActive = 1)
        BEGIN
            THROW 51005, 'A category with active subcategories cannot be deactivated.', 1;
        END;

        UPDATE Categories
        SET IsActive = 0, ModifiedDate = GETDATE()
        WHERE CategoryID = @CategoryID;

        DECLARE @RowsAffected INT = @@ROWCOUNT;
        COMMIT TRANSACTION;
        SELECT @RowsAffected AS RowsAffected;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH;
END;
GO

-- SP: Toggle Category Status
-- Deactivation is blocked while the category has active products or active subcategories.
CREATE PROCEDURE sp_ToggleCategoryStatus
    @CategoryID INT
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @CurrentIsActive BIT;

    BEGIN TRY
        BEGIN TRANSACTION;

        SELECT @CurrentIsActive = IsActive
        FROM Categories WITH (UPDLOCK, HOLDLOCK)
        WHERE CategoryID = @CategoryID;

        IF @CurrentIsActive IS NULL
        BEGIN
            THROW 51004, 'Category not found.', 1;
        END;

        IF @CurrentIsActive = 1
        BEGIN
            IF EXISTS (SELECT 1 FROM Products WHERE CategoryID = @CategoryID AND IsActive = 1)
            BEGIN
                THROW 51002, 'A category with active products cannot be deactivated.', 1;
            END;

            IF EXISTS (SELECT 1 FROM Categories WHERE ParentCategoryID = @CategoryID AND IsActive = 1)
            BEGIN
                THROW 51005, 'A category with active subcategories cannot be deactivated.', 1;
            END;
        END;

        UPDATE Categories
        SET IsActive = CASE WHEN @CurrentIsActive = 1 THEN 0 ELSE 1 END,
            ModifiedDate = GETDATE()
        WHERE CategoryID = @CategoryID;

        DECLARE @RowsAffected INT = @@ROWCOUNT;
        COMMIT TRANSACTION;
        SELECT @RowsAffected AS RowsAffected;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH;
END;
GO

-- SP: Get All Categories
CREATE PROCEDURE sp_GetCategories
    @ParentCategoryID INT = NULL,
    @IncludeInactive BIT = 0
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        c.CategoryID,
        c.CategoryName,
        c.Description,
        c.ParentCategoryID,
        c.ImageUrl,
        c.IsActive,
        c.CreatedDate,
        (SELECT COUNT(*) FROM Products p WHERE p.CategoryID = c.CategoryID AND p.IsActive = 1) AS ProductCount
    FROM Categories c
    WHERE (@IncludeInactive = 1 OR c.IsActive = 1)
      AND (@ParentCategoryID IS NULL OR c.ParentCategoryID = @ParentCategoryID)
    ORDER BY c.CategoryName;
END;
GO

-- SP: Get Category By ID
CREATE PROCEDURE sp_GetCategoryById
    @CategoryID INT
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        c.CategoryID,
        c.CategoryName,
        c.Description,
        c.ParentCategoryID,
        c.ImageUrl,
        c.IsActive,
        c.CreatedDate,
        (SELECT COUNT(*) FROM Products p WHERE p.CategoryID = c.CategoryID AND p.IsActive = 1) AS ProductCount
    FROM Categories c
    WHERE c.CategoryID = @CategoryID;
END;
GO

-- STORED PROCEDURES - PRODUCTS
-- =============================================

-- SP: Create Product
CREATE PROCEDURE sp_CreateProduct
    @VendorID INT,
    @CategoryID INT,
    @ProductName NVARCHAR(200),
    @Description NVARCHAR(MAX) = NULL,
    @Price DECIMAL(18,2),
    @StockQuantity INT = 0,
    @DiscountPercent DECIMAL(5,2) = 0,
    @SKU NVARCHAR(50) = NULL,
    @ImageUrl NVARCHAR(255) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    SET @ProductName = LTRIM(RTRIM(@ProductName));
    SET @SKU = NULLIF(LTRIM(RTRIM(@SKU)), '');

    IF NOT EXISTS (
        SELECT 1 FROM Users u
        INNER JOIN VendorProfiles vp ON vp.UserID = u.UserID
        WHERE u.UserID = @VendorID AND u.UserType = 'Vendor'
          AND u.IsActive = 1 AND vp.ApprovalStatus = 'Approved'
    )
        BEGIN
            THROW 51001, 'Your vendor account must be active and approved to manage products.', 1;
        END

    IF NOT EXISTS (SELECT 1 FROM Categories WHERE CategoryID = @CategoryID AND IsActive = 1)
        BEGIN
            THROW 51002, 'Choose an active product category.', 1;
        END

    IF @ProductName IS NULL OR @ProductName = ''
        BEGIN
            THROW 51003, 'Product name is required.', 1;
        END

    IF @Price <= 0 OR @StockQuantity < 0 OR @DiscountPercent < 0 OR @DiscountPercent > 90
        BEGIN
            THROW 51004, 'Enter a valid price, stock quantity, and discount (0-90%).', 1;
        END

    BEGIN TRY
        BEGIN TRANSACTION;
        INSERT INTO Products (VendorID, CategoryID, ProductName, Description, Price, StockQuantity, DiscountPercent, SKU, ImageUrl)
        VALUES (@VendorID, @CategoryID, @ProductName, @Description, @Price, @StockQuantity, @DiscountPercent, @SKU, @ImageUrl);

        DECLARE @ProductID INT = CONVERT(INT, SCOPE_IDENTITY());
        IF @SKU IS NULL
            UPDATE Products SET SKU = 'SP' + RIGHT('000000' + CAST(@ProductID AS VARCHAR(10)), 6)
            WHERE ProductID = @ProductID;

        COMMIT TRANSACTION;
        SELECT @ProductID AS ProductID;
    END TRY
    BEGIN CATCH
        IF XACT_STATE() <> 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END;
GO

-- SP: Update Product
CREATE PROCEDURE sp_UpdateProduct
    @ProductID INT,
    @VendorID INT,
    @CategoryID INT = NULL,
    @ProductName NVARCHAR(200) = NULL,
    @Description NVARCHAR(MAX) = NULL,
    @Price DECIMAL(18,2) = NULL,
    @StockQuantity INT = NULL,
    @DiscountPercent DECIMAL(5,2) = NULL,
    @ImageUrl NVARCHAR(255) = NULL,
    @SKU NVARCHAR(50) = NULL,
    @IsActive BIT = NULL
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (
        SELECT 1 FROM Users u
        INNER JOIN VendorProfiles vp ON vp.UserID = u.UserID
        WHERE u.UserID = @VendorID AND u.UserType = 'Vendor'
          AND u.IsActive = 1 AND vp.ApprovalStatus = 'Approved'
    )
        BEGIN
            THROW 51001, 'Your vendor account must be active and approved to manage products.', 1;
        END

    IF @CategoryID IS NOT NULL
       AND NOT EXISTS (SELECT 1 FROM Categories WHERE CategoryID = @CategoryID AND IsActive = 1)
        BEGIN
            THROW 51002, 'Choose an active product category.', 1;
        END

    IF @ProductName IS NOT NULL AND LTRIM(RTRIM(@ProductName)) = ''
        BEGIN
            THROW 51003, 'Product name cannot be empty.', 1;
        END

    IF (@Price IS NOT NULL AND @Price <= 0)
       OR (@StockQuantity IS NOT NULL AND @StockQuantity < 0)
       OR (@DiscountPercent IS NOT NULL AND (@DiscountPercent < 0 OR @DiscountPercent > 90))
        BEGIN
            THROW 51004, 'Enter a valid price, stock quantity, and discount (0-90%).', 1;
        END

    UPDATE Products
    SET CategoryID = ISNULL(@CategoryID, CategoryID),
        ProductName = ISNULL(NULLIF(LTRIM(RTRIM(@ProductName)), ''), ProductName),
        Description = ISNULL(@Description, Description),
        Price = ISNULL(@Price, Price),
        StockQuantity = ISNULL(@StockQuantity, StockQuantity),
        DiscountPercent = ISNULL(@DiscountPercent, DiscountPercent),
        ImageUrl = ISNULL(@ImageUrl, ImageUrl),
        SKU = CASE WHEN @SKU IS NULL THEN SKU ELSE NULLIF(LTRIM(RTRIM(@SKU)), '') END,
        IsActive = ISNULL(@IsActive, IsActive),
        ModifiedDate = GETDATE()
    WHERE ProductID = @ProductID AND VendorID = @VendorID;

    DECLARE @RowsAffected INT = @@ROWCOUNT;
    SELECT @RowsAffected AS RowsAffected;
END;
GO

-- SP: Delete Product (soft delete)
CREATE PROCEDURE sp_DeleteProduct
    @ProductID INT,
    @VendorID INT
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (
        SELECT 1 FROM Users u
        INNER JOIN VendorProfiles vp ON vp.UserID = u.UserID
        WHERE u.UserID = @VendorID AND u.UserType = 'Vendor'
          AND u.IsActive = 1 AND vp.ApprovalStatus = 'Approved'
    )
        BEGIN
            THROW 51001, 'Your vendor account must be active and approved to manage products.', 1;
        END

    UPDATE Products
    SET IsActive = 0, ModifiedDate = GETDATE()
    WHERE ProductID = @ProductID AND VendorID = @VendorID AND IsActive = 1;

    DECLARE @RowsAffected INT = @@ROWCOUNT;
    SELECT @RowsAffected AS RowsAffected;
END;
GO

-- SP: Toggle Vendor Product Status
CREATE PROCEDURE sp_ToggleVendorProductStatus
    @ProductID INT,
    @VendorID INT
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (
        SELECT 1 FROM Users u
        INNER JOIN VendorProfiles vp ON vp.UserID = u.UserID
        WHERE u.UserID = @VendorID AND u.UserType = 'Vendor'
          AND u.IsActive = 1 AND vp.ApprovalStatus = 'Approved'
    )
        BEGIN
            THROW 51001, 'Your vendor account must be active and approved to manage products.', 1;
        END

    UPDATE Products
    SET IsActive = CASE WHEN IsActive = 1 THEN 0 ELSE 1 END,
        ModifiedDate = GETDATE()
    WHERE ProductID = @ProductID AND VendorID = @VendorID;

    DECLARE @RowsAffected INT = @@ROWCOUNT;
    SELECT @RowsAffected AS RowsAffected;
END;
GO

-- SP: Get Product By ID
CREATE PROCEDURE sp_GetProductById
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

-- SP: Get All Products (with filters)
CREATE PROCEDURE sp_GetProducts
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
        COUNT(*) OVER() AS TotalCount   -- <-- ADD THIS LINE for total count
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
    GROUP BY p.ProductID, p.VendorID, p.CategoryID, p.ProductName, p.Description,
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

-- SP: Get Products by Vendor
CREATE PROCEDURE sp_GetVendorProducts
    @VendorID INT,
    @IsActive BIT = NULL
AS
BEGIN
    SET NOCOUNT ON;
    SELECT 
        p.ProductID, p.CategoryID, p.ProductName, p.Description,
        p.Price, p.StockQuantity, p.DiscountPercent, p.SKU, p.ImageUrl, p.IsActive,
        p.CreatedDate, p.ModifiedDate,
        c.CategoryName
    FROM Products p
    INNER JOIN Categories c ON p.CategoryID = c.CategoryID
    WHERE p.VendorID = @VendorID
      AND (@IsActive IS NULL OR p.IsActive = @IsActive)
    ORDER BY p.CreatedDate DESC;
END;
GO

-- SP: Update Product Stock
CREATE PROCEDURE sp_UpdateProductStock
    @ProductID INT,
    @QuantityChange INT,
    @Reason NVARCHAR(100) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    UPDATE Products 
    SET StockQuantity = StockQuantity + @QuantityChange, ModifiedDate = GETDATE()
    WHERE ProductID = @ProductID;
    SELECT @@ROWCOUNT AS RowsAffected;
END;
GO

-- =============================================
-- STORED PROCEDURES - SHOPPING CART
-- =============================================

-- SP: Add to Cart
CREATE PROCEDURE sp_AddToCart
    @CustomerID INT,
    @ProductID INT,
    @Quantity INT = 1
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    IF @Quantity < 1
        THROW 50001, 'Choose a valid quantity.', 1;

    DECLARE @StockQuantity INT;
    DECLARE @ExistingQuantity INT = 0;

    BEGIN TRY
        BEGIN TRANSACTION;

        SELECT @StockQuantity = StockQuantity
        FROM Products WITH (UPDLOCK, HOLDLOCK)
        WHERE ProductID = @ProductID AND IsActive = 1;

        IF @StockQuantity IS NULL
            THROW 50002, 'This product is no longer available.', 1;

        SELECT @ExistingQuantity = Quantity
        FROM ShoppingCart WITH (UPDLOCK, HOLDLOCK)
        WHERE CustomerID = @CustomerID AND ProductID = @ProductID;

        IF ISNULL(@ExistingQuantity, 0) + @Quantity > @StockQuantity
            THROW 50003, 'The requested quantity is greater than the available stock.', 1;

        IF EXISTS (SELECT 1 FROM ShoppingCart WHERE CustomerID = @CustomerID AND ProductID = @ProductID)
        BEGIN
            UPDATE ShoppingCart
            SET Quantity = Quantity + @Quantity
            WHERE CustomerID = @CustomerID AND ProductID = @ProductID;
        END
        ELSE
        BEGIN
            INSERT INTO ShoppingCart (CustomerID, ProductID, Quantity)
            VALUES (@CustomerID, @ProductID, @Quantity);
        END

        COMMIT TRANSACTION;
        SELECT 1 AS RowsAffected;
    END TRY
    BEGIN CATCH
        IF XACT_STATE() <> 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END;
GO

-- SP: Update Cart Quantity
CREATE PROCEDURE sp_UpdateCartQuantity
    @CartID INT,
    @CustomerID INT,
    @Quantity INT
AS
BEGIN
    SET NOCOUNT ON;

    IF @Quantity < 1
        THROW 50001, 'Choose a valid quantity.', 1;

    DECLARE @StockQuantity INT;
    DECLARE @ProductID INT;

    -- Read the product ID first without taking a write lock. The transaction
    -- then locks the product before updating the cart, matching AddToCart's
    -- product-then-cart lock order.
    SELECT @ProductID = ProductID
    FROM ShoppingCart
    WHERE CartID = @CartID AND CustomerID = @CustomerID;

    IF @ProductID IS NULL
    BEGIN
        SELECT 0 AS RowsAffected;
        RETURN;
    END

    BEGIN TRY
        BEGIN TRANSACTION;

        SELECT @StockQuantity = StockQuantity
        FROM Products WITH (UPDLOCK, HOLDLOCK)
        WHERE ProductID = @ProductID AND IsActive = 1;

        IF @StockQuantity IS NULL
            THROW 50002, 'This product is no longer available.', 1;

        IF @Quantity > @StockQuantity
            THROW 50003, 'The requested quantity is greater than the available stock.', 1;

        UPDATE ShoppingCart
        SET Quantity = @Quantity
        WHERE CartID = @CartID AND CustomerID = @CustomerID AND ProductID = @ProductID;

        DECLARE @RowsAffected INT = @@ROWCOUNT;
        COMMIT TRANSACTION;
        SELECT @RowsAffected AS RowsAffected;
    END TRY
    BEGIN CATCH
        IF XACT_STATE() <> 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END;
GO

-- SP: Remove from Cart
CREATE PROCEDURE sp_RemoveFromCart
    @CartID INT,
    @CustomerID INT
AS
BEGIN
    SET NOCOUNT ON;
    DELETE FROM ShoppingCart WHERE CartID = @CartID AND CustomerID = @CustomerID;
    SELECT @@ROWCOUNT AS RowsAffected;
END;
GO

-- SP: Clear Cart
CREATE PROCEDURE sp_ClearCart
    @CustomerID INT
AS
BEGIN
    SET NOCOUNT ON;
    DELETE FROM ShoppingCart WHERE CustomerID = @CustomerID;
    SELECT @@ROWCOUNT AS RowsAffected;
END;
GO

-- SP: Get Cart Items
CREATE PROCEDURE sp_GetCartItems
    @CustomerID INT
AS
BEGIN
    SET NOCOUNT ON;
    SELECT 
        sc.CartID, sc.ProductID, sc.Quantity, sc.AddedDate,
        p.ProductName, p.Description, p.Price, p.DiscountPercent, p.ImageUrl, p.StockQuantity, p.VendorID,
        c.CategoryName,
        vp.BusinessName AS VendorName,
        (p.Price * (1 - p.DiscountPercent/100) * sc.Quantity) AS ItemTotal
    FROM ShoppingCart sc
    INNER JOIN Products p ON sc.ProductID = p.ProductID
    INNER JOIN Categories c ON p.CategoryID = c.CategoryID
    INNER JOIN VendorProfiles vp ON p.VendorID = vp.UserID
    WHERE sc.CustomerID = @CustomerID;
END;
GO

-- SP: Get Cart Total
CREATE PROCEDURE sp_GetCartTotal
    @CustomerID INT
AS
BEGIN
    SET NOCOUNT ON;
    SELECT 
        COUNT(DISTINCT p.VendorID) AS VendorCount,
        ISNULL(SUM(sc.Quantity), 0) AS ItemCount,
        ISNULL(SUM(sc.Quantity), 0) AS TotalQuantity,
        ISNULL(SUM(p.Price * (1 - p.DiscountPercent/100) * sc.Quantity), 0) AS SubTotal,
        ISNULL(SUM(p.Price * (1 - p.DiscountPercent/100) * sc.Quantity * 0.10), 0) AS EstimatedTax,
        COUNT(DISTINCT p.VendorID) * 5.00 AS EstimatedShipping
    FROM ShoppingCart sc
    INNER JOIN Products p ON sc.ProductID = p.ProductID
    WHERE sc.CustomerID = @CustomerID;
END;
GO

-- =============================================
-- STORED PROCEDURES - ADDRESSES
-- =============================================

-- SP: Add Address
CREATE PROCEDURE sp_AddAddress
    @UserID INT,
    @AddressLine1 NVARCHAR(255),
    @AddressLine2 NVARCHAR(255) = NULL,
    @City NVARCHAR(100),
    @State NVARCHAR(100),
    @ZipCode NVARCHAR(20),
    @Country NVARCHAR(100) = 'Pakistan',
    @IsDefault BIT = 0
AS
BEGIN
    SET NOCOUNT ON;
    IF @IsDefault = 1
    BEGIN
        UPDATE Addresses SET IsDefault = 0 WHERE UserID = @UserID;
    END
    INSERT INTO Addresses (UserID, AddressLine1, AddressLine2, City, State, ZipCode, Country, IsDefault)
    VALUES (@UserID, @AddressLine1, @AddressLine2, @City, @State, @ZipCode, @Country, @IsDefault);
    SELECT SCOPE_IDENTITY() AS AddressID;
END;
GO

-- SP: Get User Addresses
CREATE PROCEDURE sp_GetUserAddresses
    @UserID INT
AS
BEGIN
    SET NOCOUNT ON;
    SELECT AddressID, AddressLine1, AddressLine2, City, State, ZipCode, Country, IsDefault, CreatedDate
    FROM Addresses WHERE UserID = @UserID ORDER BY IsDefault DESC, CreatedDate DESC;
END;
GO

-- SP: Get Address By ID
CREATE PROCEDURE sp_GetAddressById
    @AddressID INT
AS
BEGIN
    SET NOCOUNT ON;
    SELECT AddressID, UserID, AddressLine1, AddressLine2, City, State, ZipCode, Country, IsDefault
    FROM Addresses WHERE AddressID = @AddressID;
END;
GO

-- SP: Delete Address
CREATE PROCEDURE sp_DeleteAddress
    @AddressID INT
AS
BEGIN
    SET NOCOUNT ON;
    DELETE FROM Addresses WHERE AddressID = @AddressID;
    SELECT @@ROWCOUNT AS RowsAffected;
END;
GO

-- =============================================
-- STORED PROCEDURES - ORDERS
-- =============================================

-- SP: Create Order
-- Called inside DatabaseService.CreateOrder's transaction. Totals are calculated
-- from locked database cart/product data before this procedure is invoked.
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

-- SP: Add Order Item
CREATE PROCEDURE sp_AddOrderItem
    @OrderID INT,
    @ProductID INT,
    @VendorID INT,
    @Quantity INT,
    @UnitPrice DECIMAL(18,2),
    @DiscountAmount DECIMAL(18,2) = 0
AS
BEGIN
    SET NOCOUNT ON;

    IF @Quantity < 1
        THROW 50001, 'Order quantity must be at least one.', 1;

    -- Atomic stock update prevents concurrent orders from overselling a product.
    UPDATE Products WITH (UPDLOCK, ROWLOCK)
    SET StockQuantity = StockQuantity - @Quantity
    WHERE ProductID = @ProductID
      AND VendorID = @VendorID
      AND IsActive = 1
      AND StockQuantity >= @Quantity;

    IF @@ROWCOUNT = 0
        THROW 50004, 'One or more products no longer have enough stock. Review your cart and try again.', 1;

    DECLARE @TotalPrice DECIMAL(18,2) = (@UnitPrice * @Quantity) - @DiscountAmount;

    INSERT INTO OrderItems (OrderID, ProductID, VendorID, Quantity, UnitPrice, DiscountAmount, TotalPrice)
    VALUES (@OrderID, @ProductID, @VendorID, @Quantity, @UnitPrice, @DiscountAmount, @TotalPrice);

    SELECT SCOPE_IDENTITY() AS OrderItemID;
END;
GO

-- SP: Get Order By ID
CREATE PROCEDURE sp_GetOrderById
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

-- SP: Get Order Items
CREATE PROCEDURE sp_GetOrderItems
    @OrderID INT
AS
BEGIN
    SET NOCOUNT ON;
    SELECT 
        oi.OrderItemID, oi.ProductID, oi.VendorID, oi.Quantity, oi.UnitPrice,
        oi.DiscountAmount, oi.TotalPrice, oi.ItemStatus,
        p.ProductName, p.ImageUrl,
        vp.BusinessName AS VendorName
    FROM OrderItems oi
    INNER JOIN Products p ON oi.ProductID = p.ProductID
    INNER JOIN VendorProfiles vp ON oi.VendorID = vp.UserID
    WHERE oi.OrderID = @OrderID;
END;
GO

-- SP: Get Customer Orders
CREATE PROCEDURE sp_GetCustomerOrders
    @CustomerID INT,
    @Status NVARCHAR(20) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    SELECT 
        o.OrderID, o.OrderDate, o.OrderStatus, o.PaymentStatus, o.TotalAmount,
        o.TrackingNumber,
        COUNT(oi.OrderItemID) AS ItemCount
    FROM Orders o
    LEFT JOIN OrderItems oi ON o.OrderID = oi.OrderID
    WHERE o.CustomerID = @CustomerID
      AND (@Status IS NULL OR o.OrderStatus = @Status)
    GROUP BY o.OrderID, o.OrderDate, o.OrderStatus, o.PaymentStatus, o.TotalAmount, o.TrackingNumber
    ORDER BY o.OrderDate DESC;
END;
GO

-- SP: Get Vendor Orders
CREATE PROCEDURE sp_GetVendorOrders
    @VendorID INT,
    @Status NVARCHAR(20) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    SELECT 
        o.OrderID, o.CustomerID, o.OrderDate, o.OrderStatus, o.PaymentStatus, o.TotalAmount,
        oi.OrderItemID, oi.ProductID, oi.Quantity, oi.UnitPrice, oi.TotalPrice, oi.ItemStatus,
        p.ProductName,
        CONCAT(u.FirstName, ' ', u.LastName) AS CustomerName
    FROM Orders o
    INNER JOIN OrderItems oi ON o.OrderID = oi.OrderID
    INNER JOIN Products p ON oi.ProductID = p.ProductID
    INNER JOIN Users u ON o.CustomerID = u.UserID
    WHERE oi.VendorID = @VendorID
      AND (@Status IS NULL OR oi.ItemStatus = @Status)
    ORDER BY o.OrderDate DESC;
END;
GO

-- SP: Cancel an eligible customer order (ownership and status checked atomically)
CREATE OR ALTER PROCEDURE sp_CancelCustomerOrder
    @OrderID INT,
    @CustomerID INT
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;
    DECLARE @PreviousStatus NVARCHAR(20);
    BEGIN TRY
        BEGIN TRANSACTION;
        SELECT @PreviousStatus=OrderStatus
        FROM Orders WITH (UPDLOCK,HOLDLOCK)
        WHERE OrderID=@OrderID AND CustomerID=@CustomerID;
        IF @PreviousStatus IS NULL OR @PreviousStatus NOT IN ('Pending','Confirmed','Processing')
        BEGIN
            ROLLBACK TRANSACTION;
            SELECT 0 AS RowsAffected;
            RETURN;
        END;

        UPDATE Products
        SET StockQuantity=StockQuantity+R.Quantity, ModifiedDate=GETDATE()
        FROM Products
        INNER JOIN (
            SELECT ProductID,SUM(Quantity) AS Quantity
            FROM OrderItems
            WHERE OrderID=@OrderID AND ISNULL(ItemStatus,'Pending')<>'Cancelled'
            GROUP BY ProductID
        ) R ON R.ProductID=Products.ProductID;

        UPDATE OrderItems SET ItemStatus='Cancelled'
        WHERE OrderID=@OrderID AND ISNULL(ItemStatus,'Pending')<>'Cancelled';

        UPDATE Orders SET OrderStatus='Cancelled',ModifiedDate=GETDATE()
        WHERE OrderID=@OrderID AND CustomerID=@CustomerID AND OrderStatus=@PreviousStatus;
        IF @@ROWCOUNT<>1
        BEGIN
            ROLLBACK TRANSACTION;
            SELECT 0 AS RowsAffected;
            RETURN;
        END;
        INSERT INTO OrderStatusHistory (OrderID,PreviousStatus,NewStatus,ChangedBy,Notes)
        VALUES (@OrderID,@PreviousStatus,'Cancelled',@CustomerID,'Order cancelled by customer');
        COMMIT TRANSACTION;
        SELECT 1 AS RowsAffected;
    END TRY
    BEGIN CATCH
        IF XACT_STATE()<>0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END;
GO

-- SP: Update Order Status
CREATE PROCEDURE sp_UpdateOrderStatus
    @OrderID INT,
    @NewStatus NVARCHAR(20),
    @ChangedBy INT,
    @Notes NVARCHAR(255) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @PreviousStatus NVARCHAR(20);
    SELECT @PreviousStatus = OrderStatus FROM Orders WHERE OrderID = @OrderID;

    UPDATE Orders SET OrderStatus = @NewStatus, ModifiedDate = GETDATE() WHERE OrderID = @OrderID;

    INSERT INTO OrderStatusHistory (OrderID, PreviousStatus, NewStatus, ChangedBy, Notes)
    VALUES (@OrderID, @PreviousStatus, @NewStatus, @ChangedBy, @Notes);

    SELECT @@ROWCOUNT AS RowsAffected;
END;
GO

-- SP: Update Order Item Status
CREATE OR ALTER PROCEDURE sp_UpdateOrderItemStatus
    @OrderItemID INT, @VendorID INT, @NewStatus NVARCHAR(20)
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;
    IF @NewStatus NOT IN ('Pending','Confirmed','Shipped','Delivered')
        THROW 50021, 'Unsupported order item status.', 1;

    DECLARE @OrderID INT, @PreviousStatus NVARCHAR(20), @NextStatus NVARCHAR(20);
    DECLARE @Total INT, @Cancelled INT, @Active INT, @Delivered INT, @Shipped INT, @Pending INT, @Confirmed INT;
    BEGIN TRY
        BEGIN TRANSACTION;
        SELECT @OrderID=OrderID FROM OrderItems WITH (UPDLOCK,HOLDLOCK)
        WHERE OrderItemID=@OrderItemID AND VendorID=@VendorID;
        IF @OrderID IS NULL
        BEGIN
            ROLLBACK TRANSACTION;
            SELECT 0 AS RowsAffected;
            RETURN;
        END;
        SELECT @PreviousStatus=OrderStatus FROM Orders WITH (UPDLOCK,HOLDLOCK) WHERE OrderID=@OrderID;
        UPDATE OrderItems SET ItemStatus=@NewStatus WHERE OrderItemID=@OrderItemID AND VendorID=@VendorID;
        IF @@ROWCOUNT<>1
        BEGIN
            ROLLBACK TRANSACTION;
            SELECT 0 AS RowsAffected;
            RETURN;
        END;

        SELECT @Total=COUNT(*),
               @Cancelled=SUM(CASE WHEN ISNULL(ItemStatus,'Pending')='Cancelled' THEN 1 ELSE 0 END),
               @Active=SUM(CASE WHEN ISNULL(ItemStatus,'Pending') NOT IN ('Cancelled','Returned') THEN 1 ELSE 0 END),
               @Delivered=SUM(CASE WHEN ISNULL(ItemStatus,'Pending')='Delivered' THEN 1 ELSE 0 END),
               @Shipped=SUM(CASE WHEN ISNULL(ItemStatus,'Pending')='Shipped' THEN 1 ELSE 0 END),
               @Pending=SUM(CASE WHEN ISNULL(ItemStatus,'Pending')='Pending' THEN 1 ELSE 0 END),
               @Confirmed=SUM(CASE WHEN ISNULL(ItemStatus,'Pending') IN ('Confirmed','Processing') THEN 1 ELSE 0 END)
        FROM OrderItems WHERE OrderID=@OrderID;

        SET @NextStatus=@PreviousStatus;
        IF @Total>0 AND @Cancelled=@Total SET @NextStatus='Cancelled';
        ELSE IF @Active>0 AND @Delivered=@Active SET @NextStatus='Delivered';
        ELSE IF @Shipped>0 SET @NextStatus='Shipped';
        ELSE IF @Pending>0 SET @NextStatus='Pending';
        ELSE IF @Active>0 AND @Confirmed+@Delivered=@Active SET @NextStatus='Confirmed';

        IF @NextStatus<>@PreviousStatus
        BEGIN
            UPDATE Orders SET OrderStatus=@NextStatus, ModifiedDate=GETDATE() WHERE OrderID=@OrderID;
            INSERT INTO OrderStatusHistory (OrderID,PreviousStatus,NewStatus,ChangedBy,Notes)
            VALUES (@OrderID,@PreviousStatus,@NextStatus,@VendorID,'Order status recalculated after vendor item status update');
        END;
        COMMIT TRANSACTION;
        SELECT 1 AS RowsAffected;
    END TRY
    BEGIN CATCH
        IF XACT_STATE()<>0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END;
GO

-- SP: Get All Orders (Admin)
CREATE PROCEDURE sp_GetAllOrders
    @Status NVARCHAR(20) = NULL,
    @FromDate DATE = NULL,
    @ToDate DATE = NULL,
    @PageNumber INT = 1,
    @PageSize INT = 50
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @Offset INT = (@PageNumber - 1) * @PageSize;

    SELECT 
        o.OrderID, o.CustomerID, o.OrderDate, o.OrderStatus, o.PaymentStatus,
        o.TotalAmount, o.TrackingNumber,
        CONCAT(u.FirstName, ' ', u.LastName) AS CustomerName,
        COUNT(oi.OrderItemID) AS ItemCount
    FROM Orders o
    INNER JOIN Users u ON o.CustomerID = u.UserID
    LEFT JOIN OrderItems oi ON o.OrderID = oi.OrderID
    WHERE (@Status IS NULL OR o.OrderStatus = @Status)
      AND (@FromDate IS NULL OR CAST(o.OrderDate AS DATE) >= @FromDate)
      AND (@ToDate IS NULL OR CAST(o.OrderDate AS DATE) <= @ToDate)
    GROUP BY o.OrderID, o.CustomerID, o.OrderDate, o.OrderStatus, o.PaymentStatus, o.TotalAmount, o.TrackingNumber, u.FirstName, u.LastName
    ORDER BY o.OrderDate DESC
    OFFSET @Offset ROWS FETCH NEXT @PageSize ROWS ONLY;
END;
GO

-- =============================================
-- STORED PROCEDURES - PAYMENTS
-- =============================================

-- SP: Create Payment
CREATE PROCEDURE sp_CreatePayment
    @OrderID INT,
    @PaymentMethod NVARCHAR(50),
    @Amount DECIMAL(18,2),
    @TransactionID NVARCHAR(100) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    INSERT INTO Payments (OrderID, PaymentMethod, Amount, TransactionID, PaymentStatus, PaymentDate)
    VALUES (@OrderID, @PaymentMethod, @Amount, @TransactionID, 'Completed', GETDATE());

    UPDATE Orders SET PaymentStatus = 'Paid' WHERE OrderID = @OrderID;

    SELECT SCOPE_IDENTITY() AS PaymentID;
END;
GO

-- SP: Update Payment Status
CREATE PROCEDURE sp_UpdatePaymentStatus
    @PaymentID INT,
    @Status NVARCHAR(20),
    @FailureReason NVARCHAR(255) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    UPDATE Payments 
    SET PaymentStatus = @Status, FailureReason = @FailureReason, PaymentDate = CASE WHEN @Status = 'Completed' THEN GETDATE() ELSE PaymentDate END
    WHERE PaymentID = @PaymentID;

    DECLARE @OrderID INT;
    SELECT @OrderID = OrderID FROM Payments WHERE PaymentID = @PaymentID;
    UPDATE Orders SET PaymentStatus = @Status WHERE OrderID = @OrderID;

    SELECT @@ROWCOUNT AS RowsAffected;
END;
GO

-- =============================================
-- STORED PROCEDURES - REVIEWS
-- =============================================

-- SP: Add Review
CREATE PROCEDURE sp_AddReview
    @ProductID INT,
    @CustomerID INT,
    @OrderItemID INT,
    @Rating INT,
    @Comment NVARCHAR(MAX) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    IF @Rating < 1 OR @Rating > 5 OR (@Comment IS NOT NULL AND LEN(@Comment) > 1000)
    BEGIN
        SELECT 0 AS Success, 'Rating must be 1 to 5 and comment cannot exceed 1000 characters' AS Message;
        RETURN;
    END

    IF NOT EXISTS (SELECT 1 FROM OrderItems oi
                   INNER JOIN Orders o ON oi.OrderID = o.OrderID
                   WHERE oi.OrderItemID = @OrderItemID
                     AND oi.ProductID = @ProductID
                     AND o.CustomerID = @CustomerID
                     AND oi.ItemStatus = 'Delivered')
    BEGIN
        SELECT 0 AS Success, 'You can only review the delivered product you purchased' AS Message;
        RETURN;
    END

    IF EXISTS (SELECT 1 FROM Reviews WITH (UPDLOCK, HOLDLOCK) WHERE OrderItemID = @OrderItemID)
    BEGIN
        SELECT 0 AS Success, 'You have already reviewed this purchase' AS Message;
        RETURN;
    END

    INSERT INTO Reviews (ProductID, CustomerID, OrderItemID, Rating, Comment, IsApproved, ReviewStatus)
    VALUES (@ProductID, @CustomerID, @OrderItemID, @Rating, @Comment, 0, 'Pending');

    SELECT 1 AS Success, 'Review submitted successfully' AS Message, SCOPE_IDENTITY() AS ReviewID;
END;
GO

-- SP: Approve Review (Admin)
CREATE PROCEDURE sp_ApproveReview
    @ReviewID INT
AS
BEGIN
    SET NOCOUNT ON;
    UPDATE Reviews
    SET IsApproved = 1, ReviewStatus = 'Approved', ModerationReason = NULL
    WHERE ReviewID = @ReviewID AND ReviewStatus = 'Pending';
    IF @@ROWCOUNT > 0
        SELECT 1 AS Success, 'Review approved' AS Message;
    ELSE IF EXISTS (SELECT 1 FROM Reviews WHERE ReviewID = @ReviewID)
        SELECT 0 AS Success, 'Only pending reviews can be approved' AS Message;
    ELSE
        SELECT 0 AS Success, 'Review not found' AS Message;
END;
GO

-- SP: Get Product Reviews
CREATE PROCEDURE sp_GetProductReviews
    @ProductID INT,
    @OnlyApproved BIT = 1
AS
BEGIN
    SET NOCOUNT ON;
    SELECT 
        r.ReviewID, r.Rating, r.Comment, r.CreatedDate, r.IsApproved,
        CONCAT(u.FirstName, ' ', u.LastName) AS CustomerName
    FROM Reviews r
    INNER JOIN Users u ON r.CustomerID = u.UserID
    WHERE r.ProductID = @ProductID
      AND (@OnlyApproved = 0 OR (r.IsApproved = 1 AND r.ReviewStatus = 'Approved'))
    ORDER BY r.CreatedDate DESC;
END;
GO

-- SP: Get Pending Reviews (Admin)
CREATE PROCEDURE sp_GetPendingReviews
AS
BEGIN
    SET NOCOUNT ON;
    SELECT 
        r.ReviewID, r.ProductID, r.Rating, r.Comment, r.CreatedDate,
        p.ProductName,
        CONCAT(u.FirstName, ' ', u.LastName) AS CustomerName
    FROM Reviews r
    INNER JOIN Products p ON r.ProductID = p.ProductID
    INNER JOIN Users u ON r.CustomerID = u.UserID
    WHERE r.ReviewStatus = 'Pending'
    ORDER BY r.CreatedDate DESC;
END;
GO

-- SP: Get Admin Reviews by Status
CREATE PROCEDURE sp_GetAdminReviews
    @Status NVARCHAR(20) = 'All'
AS
BEGIN
    SET NOCOUNT ON;
    SELECT r.ReviewID, r.ProductID, r.OrderItemID, r.Rating, r.Comment,
           r.CreatedDate, r.ReviewStatus AS Status, r.ModerationReason,
           p.ProductName, CONCAT(u.FirstName, ' ', u.LastName) AS CustomerName
    FROM Reviews r
    INNER JOIN Products p ON r.ProductID = p.ProductID
    INNER JOIN Users u ON r.CustomerID = u.UserID
    WHERE @Status = 'All' OR r.ReviewStatus = @Status
    ORDER BY r.CreatedDate DESC;
END;
GO

-- SP: Moderate a review (approve, reject or remove)
CREATE PROCEDURE sp_ModerateReview
    @ReviewID INT,
    @Decision NVARCHAR(20),
    @Reason NVARCHAR(500) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    IF @Decision NOT IN ('Approved', 'Rejected', 'Removed')
    BEGIN
        SELECT 0 AS Success, 'Invalid moderation decision' AS Message;
        RETURN;
    END
    UPDATE Reviews
    SET ReviewStatus = @Decision,
        IsApproved = CASE WHEN @Decision = 'Approved' THEN 1 ELSE 0 END,
        ModerationReason = CASE WHEN @Decision = 'Rejected' THEN LTRIM(RTRIM(@Reason)) ELSE NULL END
    WHERE ReviewID = @ReviewID
      AND ((@Decision IN ('Approved', 'Rejected') AND ReviewStatus = 'Pending')
           OR (@Decision = 'Removed' AND ReviewStatus IN ('Approved', 'Rejected')));

    IF @@ROWCOUNT > 0
        SELECT 1 AS Success, 'Review moderation updated' AS Message;
    ELSE IF NOT EXISTS (SELECT 1 FROM Reviews WHERE ReviewID = @ReviewID)
        SELECT 0 AS Success, 'Review not found' AS Message;
    ELSE
        SELECT 0 AS Success, 'This review cannot be moved to the requested status' AS Message;
END;
GO

-- =============================================
-- STORED PROCEDURES - REPORTS
-- =============================================

-- SP: Get Invoice Data
CREATE PROCEDURE sp_GetInvoiceData
    @OrderID INT
AS
BEGIN
    SET NOCOUNT ON;
    SELECT 
        o.OrderID,
        o.OrderDate,
        o.OrderStatus,
        o.PaymentStatus,
        o.PaymentMethod,
        o.SubTotal,
        o.ShippingCost,
        o.TaxAmount,
        o.DiscountAmount,
        o.TotalAmount,
        o.TrackingNumber,
        o.Notes,
        u.UserID AS CustomerID,
        CONCAT(u.FirstName, ' ', u.LastName) AS CustomerName,
        u.Email AS CustomerEmail,
        u.PhoneNumber AS CustomerPhone,
        a.AddressLine1,
        a.AddressLine2,
        a.City,
        a.State,
        a.ZipCode,
        a.Country,
        oi.OrderItemID,
        oi.ProductID,
        p.ProductName,
        p.SKU,
        oi.Quantity,
        oi.UnitPrice,
        oi.DiscountAmount AS ItemDiscount,
        oi.TotalPrice AS ItemTotal,
        vp.BusinessName AS VendorName,
        vu.Email AS VendorEmail
    FROM Orders o
    INNER JOIN Users u ON o.CustomerID = u.UserID
    INNER JOIN Addresses a ON o.AddressID = a.AddressID
    INNER JOIN OrderItems oi ON o.OrderID = oi.OrderID
    INNER JOIN Products p ON oi.ProductID = p.ProductID
    INNER JOIN Users vu ON oi.VendorID = vu.UserID
    INNER JOIN VendorProfiles vp ON vu.UserID = vp.UserID
    WHERE o.OrderID = @OrderID;
END;
GO

-- SP: Get Sales Report Data
CREATE PROCEDURE sp_GetSalesReportData
    @ReportType NVARCHAR(20) = 'daily',
    @FromDate DATE = NULL,
    @ToDate DATE = NULL
AS
BEGIN
    SET NOCOUNT ON;

    IF @ReportType NOT IN ('daily', 'weekly', 'monthly', 'yearly')
        THROW 51060, 'Invalid sales report grouping.', 1;

    SET @ToDate = ISNULL(@ToDate, CAST(GETDATE() AS DATE));
    IF @FromDate IS NULL
    BEGIN
        IF @ReportType = 'daily' SET @FromDate = DATEADD(DAY, -30, @ToDate);
        ELSE IF @ReportType = 'weekly' SET @FromDate = DATEADD(WEEK, -12, @ToDate);
        ELSE IF @ReportType = 'monthly' SET @FromDate = DATEADD(MONTH, -12, @ToDate);
        ELSE SET @FromDate = DATEADD(YEAR, -5, @ToDate);
    END

    IF @FromDate > @ToDate
        THROW 51061, 'The start date must not be later than the end date.', 1;

    ;WITH ReportOrders AS
    (
        SELECT
            o.OrderID,
            o.CustomerID,
            o.TotalAmount,
            o.SubTotal,
            o.ShippingCost,
            o.TaxAmount,
            CASE
                WHEN @ReportType = 'daily' THEN CAST(o.OrderDate AS DATE)
                WHEN @ReportType = 'weekly' THEN DATEADD(DAY, -(DATEDIFF(DAY, 0, CAST(o.OrderDate AS DATE)) % 7), CAST(o.OrderDate AS DATE))
                WHEN @ReportType = 'monthly' THEN DATEFROMPARTS(YEAR(o.OrderDate), MONTH(o.OrderDate), 1)
                WHEN @ReportType = 'yearly' THEN DATEFROMPARTS(YEAR(o.OrderDate), 1, 1)
            END AS PeriodDate
        FROM Orders o
        WHERE o.OrderDate >= @FromDate
          AND o.OrderDate < DATEADD(DAY, 1, @ToDate)
          AND o.OrderStatus NOT IN ('Cancelled', 'Refunded')
          AND ISNULL(o.PaymentStatus, '') <> 'Refunded'
    )
    SELECT
        CONVERT(VARCHAR(10), PeriodDate, 23) AS Period,
        COUNT(DISTINCT OrderID) AS TotalOrders,
        SUM(TotalAmount) AS TotalRevenue,
        SUM(SubTotal) AS TotalSubTotal,
        SUM(ShippingCost) AS TotalShipping,
        SUM(TaxAmount) AS TotalTax,
        AVG(TotalAmount) AS AverageOrderValue,
        COUNT(DISTINCT CustomerID) AS UniqueCustomers
    FROM ReportOrders
    GROUP BY PeriodDate
    ORDER BY PeriodDate;
END;
GO

-- SP: Get Top Vendors
CREATE PROCEDURE sp_GetTopVendors
    @FromDate DATE = NULL,
    @ToDate DATE = NULL,
    @TopN INT = 10
AS
BEGIN
    SET NOCOUNT ON;
    IF @FromDate IS NULL SET @FromDate = DATEADD(MONTH, -1, CAST(GETDATE() AS DATE));
    IF @ToDate IS NULL SET @ToDate = CAST(GETDATE() AS DATE);

    SELECT TOP (@TopN)
        vp.UserID AS VendorID,
        vp.BusinessName,
        CONCAT(u.FirstName, ' ', u.LastName) AS OwnerName,
        COUNT(DISTINCT oi.OrderID) AS TotalOrders,
        SUM(oi.TotalPrice) AS TotalRevenue,
        COUNT(DISTINCT oi.ProductID) AS ProductsSold
    FROM OrderItems oi
    INNER JOIN Orders o ON oi.OrderID = o.OrderID
    INNER JOIN VendorProfiles vp ON oi.VendorID = vp.UserID
    INNER JOIN Users u ON vp.UserID = u.UserID
    WHERE o.OrderStatus NOT IN ('Cancelled', 'Refunded')
      AND ISNULL(o.PaymentStatus, '') <> 'Refunded'
      AND CAST(o.OrderDate AS DATE) BETWEEN @FromDate AND @ToDate
    GROUP BY vp.UserID, vp.BusinessName, u.FirstName, u.LastName
    ORDER BY TotalRevenue DESC;
END;
GO

-- SP: Get Best Selling Products
CREATE PROCEDURE sp_GetBestSellingProducts
    @FromDate DATE = NULL,
    @ToDate DATE = NULL,
    @TopN INT = 10
AS
BEGIN
    SET NOCOUNT ON;
    IF @FromDate IS NULL SET @FromDate = DATEADD(MONTH, -1, CAST(GETDATE() AS DATE));
    IF @ToDate IS NULL SET @ToDate = CAST(GETDATE() AS DATE);

    SELECT TOP (@TopN)
        p.ProductID,
        p.ProductName,
        p.SKU,
        c.CategoryName,
        vp.BusinessName AS VendorName,
        SUM(oi.Quantity) AS TotalQuantitySold,
        SUM(oi.TotalPrice) AS TotalRevenue,
        AVG(oi.UnitPrice) AS AveragePrice
    FROM OrderItems oi
    INNER JOIN Orders o ON oi.OrderID = o.OrderID
    INNER JOIN Products p ON oi.ProductID = p.ProductID
    INNER JOIN Categories c ON p.CategoryID = c.CategoryID
    INNER JOIN VendorProfiles vp ON p.VendorID = vp.UserID
    WHERE o.OrderStatus NOT IN ('Cancelled', 'Refunded')
      AND ISNULL(o.PaymentStatus, '') <> 'Refunded'
      AND CAST(o.OrderDate AS DATE) BETWEEN @FromDate AND @ToDate
    GROUP BY p.ProductID, p.ProductName, p.SKU, c.CategoryName, vp.BusinessName
    ORDER BY TotalQuantitySold DESC;
END;
GO

-- SP: Get Dashboard Stats
CREATE PROCEDURE sp_GetDashboardStats
AS
BEGIN
    SET NOCOUNT ON;
    SELECT 
        (SELECT COUNT(*) FROM Users WHERE UserType = 'Customer' AND IsActive = 1) AS TotalCustomers,
        (SELECT COUNT(*) FROM Users WHERE UserType = 'Vendor' AND IsActive = 1) AS TotalVendors,
        (SELECT COUNT(*) FROM Products WHERE IsActive = 1) AS TotalProducts,
        (SELECT COUNT(*) FROM Orders WHERE CAST(OrderDate AS DATE) = CAST(GETDATE() AS DATE)) AS TodayOrders,
        (SELECT ISNULL(SUM(TotalAmount), 0) FROM Orders WHERE OrderStatus NOT IN ('Cancelled', 'Refunded') AND CAST(OrderDate AS DATE) = CAST(GETDATE() AS DATE)) AS TodayRevenue,
        (SELECT COUNT(*) FROM Orders WHERE OrderStatus = 'Pending') AS PendingOrders,
        (SELECT COUNT(*) FROM VendorProfiles WHERE ApprovalStatus = 'Pending') AS PendingVendors,
        (SELECT COUNT(*) FROM Reviews WHERE IsApproved = 0) AS PendingReviews;
END;
GO

-- =============================================
-- ADDITIONAL TABLES FOR ORDER FLOW COMPLETION
-- =============================================

-- Disputes Table (for customer/vendor dispute management)
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Disputes')
BEGIN
    CREATE TABLE Disputes (
        DisputeID INT IDENTITY(1,1) PRIMARY KEY,
        OrderID INT NOT NULL,
        CustomerID INT NULL,
        VendorID INT NULL,
        Reason NVARCHAR(MAX) NOT NULL,
        Status NVARCHAR(20) DEFAULT 'Pending', -- 'Pending', 'Resolved', 'Cancelled', 'Refunded'
        AdminNotes NVARCHAR(MAX),
        CreatedDate DATETIME DEFAULT GETDATE(),
        ResolvedDate DATETIME NULL,
        ResolutionAction NVARCHAR(20) NULL,
        CONSTRAINT FK_Disputes_Order FOREIGN KEY (OrderID) REFERENCES Orders(OrderID),
        CONSTRAINT FK_Disputes_Customer FOREIGN KEY (CustomerID) REFERENCES Users(UserID),
        CONSTRAINT FK_Disputes_Vendor FOREIGN KEY (VendorID) REFERENCES Users(UserID)
    );
END
GO

IF COL_LENGTH('dbo.Disputes', 'ResolutionAction') IS NULL
    ALTER TABLE Disputes ADD ResolutionAction NVARCHAR(20) NULL;
GO

-- =============================================
-- STORED PROCEDURES FOR ADMIN ORDER & DISPUTE MANAGEMENT
-- =============================================

-- SP: Get All Orders (Admin View)
CREATE OR ALTER PROCEDURE sp_GetAllOrders
    @Status NVARCHAR(20) = NULL,
    @FromDate DATE = NULL,
    @ToDate DATE = NULL,
    @PageNumber INT = 1,
    @PageSize INT = 50
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @Offset INT = (@PageNumber - 1) * @PageSize;

    SELECT 
        o.OrderID,
        o.CustomerID,
        CONCAT(u.FirstName, ' ', u.LastName) AS CustomerName,
        o.OrderDate,
        o.OrderStatus,
        o.PaymentStatus,
        o.TotalAmount,
        COUNT(oi.OrderItemID) AS ItemCount,
        CASE WHEN EXISTS (SELECT 1 FROM Disputes d WHERE d.OrderID = o.OrderID AND d.Status IN ('Pending', 'Open', 'Under Review')) 
             THEN 1 ELSE 0 END AS HasDispute
    FROM Orders o
    INNER JOIN Users u ON o.CustomerID = u.UserID
    LEFT JOIN OrderItems oi ON o.OrderID = oi.OrderID
    WHERE (@Status IS NULL OR o.OrderStatus = @Status)
      AND (@FromDate IS NULL OR CAST(o.OrderDate AS DATE) >= @FromDate)
      AND (@ToDate IS NULL OR CAST(o.OrderDate AS DATE) <= @ToDate)
    GROUP BY o.OrderID, o.CustomerID, o.OrderDate, o.OrderStatus, o.PaymentStatus, o.TotalAmount, u.FirstName, u.LastName
    ORDER BY o.OrderDate DESC
    OFFSET @Offset ROWS FETCH NEXT @PageSize ROWS ONLY;
END;
GO

-- SP: Create Dispute
CREATE OR ALTER PROCEDURE sp_CreateDispute
    @OrderID INT,
    @CustomerID INT = NULL,
    @VendorID INT = NULL,
    @Reason NVARCHAR(MAX),
    @Status NVARCHAR(20) = 'Pending'
AS
BEGIN
    INSERT INTO Disputes (OrderID, CustomerID, VendorID, Reason, Status)
    VALUES (@OrderID, @CustomerID, @VendorID, @Reason, @Status);
    SELECT SCOPE_IDENTITY() AS DisputeID;
END;
GO

-- SP: Get All Disputes (Admin)
CREATE OR ALTER PROCEDURE sp_GetAllDisputes
    @Status NVARCHAR(20) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    SELECT d.DisputeID, d.OrderID, CONCAT('ORD-', d.OrderID) AS OrderNumber,
        d.CustomerID, NULLIF(LTRIM(RTRIM(CONCAT(cu.FirstName, ' ', cu.LastName))), '') AS CustomerName,
        d.VendorID, vp.BusinessName AS VendorName, d.Reason,
        CASE WHEN d.Status IN ('CancelOrder', 'Refund') THEN 'Resolved' ELSE d.Status END AS Status,
        d.CreatedDate, d.AdminNotes,
        COALESCE(d.ResolutionAction, CASE WHEN d.Status IN ('CancelOrder', 'Refund') THEN d.Status END) AS ResolutionAction,
        d.ResolvedDate
    FROM Disputes d
    LEFT JOIN Users cu ON d.CustomerID = cu.UserID
    LEFT JOIN VendorProfiles vp ON d.VendorID = vp.UserID
    WHERE (@Status IS NULL OR CASE WHEN d.Status IN ('CancelOrder', 'Refund') THEN 'Resolved' ELSE d.Status END = @Status)
    ORDER BY d.CreatedDate DESC;
END;
GO

-- SP: Resolve Dispute
-- Refunds are recorded as pending manual processing; SellPoint has no live payment gateway.
CREATE OR ALTER PROCEDURE sp_ResolveDispute
    @DisputeID INT, @AdminNotes NVARCHAR(MAX), @Action NVARCHAR(20)
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;
    IF @Action NOT IN ('UnderReview', 'Resolve', 'Reject', 'CancelOrder', 'Refund')
        THROW 51020, 'Unsupported dispute action.', 1;
    IF NULLIF(LTRIM(RTRIM(@AdminNotes)), '') IS NULL
        THROW 51021, 'Admin notes are required.', 1;
    DECLARE @OrderID INT, @CustomerID INT, @CurrentStatus NVARCHAR(20);
    DECLARE @CancelResult TABLE (RowsAffected INT);
    BEGIN TRY
        BEGIN TRANSACTION;
        SELECT @OrderID = OrderID, @CurrentStatus = Status
        FROM Disputes WITH (UPDLOCK, HOLDLOCK) WHERE DisputeID = @DisputeID;
        IF @OrderID IS NULL OR @CurrentStatus NOT IN ('Pending', 'Open', 'Under Review')
        BEGIN
            ROLLBACK TRANSACTION;
            SELECT 0 AS RowsAffected;
            RETURN;
        END;
        SELECT @CustomerID = CustomerID FROM Orders WHERE OrderID = @OrderID;
        IF @Action = 'CancelOrder'
        BEGIN
            INSERT INTO @CancelResult EXEC sp_CancelCustomerOrder @OrderID = @OrderID, @CustomerID = @CustomerID;
            IF NOT EXISTS (SELECT 1 FROM @CancelResult WHERE RowsAffected = 1)
                THROW 51022, 'This order is no longer eligible for cancellation.', 1;
            UPDATE Payments SET PaymentStatus = CASE
                WHEN PaymentStatus IN ('Pending', 'Failed') THEN 'Cancelled'
                WHEN PaymentStatus IN ('Completed', 'Paid') THEN 'Refund Pending'
                ELSE PaymentStatus END WHERE OrderID = @OrderID;
            UPDATE Orders SET PaymentStatus = CASE
                WHEN EXISTS (SELECT 1 FROM Payments WHERE OrderID = @OrderID AND PaymentStatus = 'Refund Pending') THEN 'Refund Pending'
                WHEN EXISTS (SELECT 1 FROM Payments WHERE OrderID = @OrderID AND PaymentStatus = 'Cancelled') THEN 'Cancelled'
                ELSE PaymentStatus END WHERE OrderID = @OrderID;
        END
        ELSE IF @Action = 'Refund'
        BEGIN
            IF NOT EXISTS (SELECT 1 FROM Payments WHERE OrderID = @OrderID AND PaymentStatus IN ('Completed', 'Paid'))
                THROW 51023, 'A refund can only be requested for a captured payment.', 1;
            UPDATE Payments SET PaymentStatus = 'Refund Pending' WHERE OrderID = @OrderID AND PaymentStatus IN ('Completed', 'Paid');
            UPDATE Orders SET PaymentStatus = 'Refund Pending', ModifiedDate = GETDATE() WHERE OrderID = @OrderID;
        END;
        UPDATE Disputes
        SET Status = CASE WHEN @Action = 'UnderReview' THEN 'Under Review' WHEN @Action = 'Reject' THEN 'Rejected' ELSE 'Resolved' END,
            ResolutionAction = CASE WHEN @Action = 'UnderReview' THEN NULL ELSE @Action END,
            AdminNotes = @AdminNotes,
            ResolvedDate = CASE WHEN @Action = 'UnderReview' THEN NULL ELSE GETDATE() END
        WHERE DisputeID = @DisputeID;
        COMMIT TRANSACTION;
        SELECT 1 AS RowsAffected;
    END TRY
    BEGIN CATCH
        IF XACT_STATE() <> 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END;
GO


-- =============================================
-- CUSTOMER WISHLIST STORED PROCEDURES
-- =============================================

-- SP: Get a customer's wishlist with public product and store details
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

-- SP: Add a product to a customer's wishlist
CREATE OR ALTER PROCEDURE sp_AddCustomerWishlistItem
    @CustomerID INT,
    @ProductID INT
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (
        SELECT 1
        FROM Products p
        INNER JOIN VendorProfiles vp ON vp.UserID = p.VendorID
        INNER JOIN Users vendorUser ON vendorUser.UserID = vp.UserID
        WHERE p.ProductID = @ProductID
          AND p.IsActive = 1
          AND vendorUser.IsActive = 1
          AND vp.ApprovalStatus = 'Approved'
    )
    BEGIN
        ;THROW 50001, 'Product is not available for wishlist.', 1;
    END;

    IF NOT EXISTS (
        SELECT 1 FROM WishlistItems
        WHERE CustomerID = @CustomerID AND ProductID = @ProductID
    )
    BEGIN
        INSERT INTO WishlistItems (CustomerID, ProductID)
        VALUES (@CustomerID, @ProductID);
    END;

    SELECT WishlistItemID
    FROM WishlistItems
    WHERE CustomerID = @CustomerID AND ProductID = @ProductID;
END;
GO

-- SP: Remove a product from a customer's wishlist
CREATE OR ALTER PROCEDURE sp_RemoveCustomerWishlistItem
    @CustomerID INT,
    @ProductID INT
AS
BEGIN
    SET NOCOUNT ON;

    DELETE FROM WishlistItems
    WHERE CustomerID = @CustomerID AND ProductID = @ProductID;

    SELECT @@ROWCOUNT AS RowsAffected;
END;
GO

-- SP: Check whether a product is in a customer's wishlist
CREATE OR ALTER PROCEDURE sp_IsProductInCustomerWishlist
    @CustomerID INT,
    @ProductID INT
AS
BEGIN
    SET NOCOUNT ON;

    SELECT CAST(
        CASE WHEN EXISTS (
            SELECT 1 FROM WishlistItems
            WHERE CustomerID = @CustomerID AND ProductID = @ProductID
        ) THEN 1 ELSE 0 END
    AS BIT) AS IsInWishlist;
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

-- =============================================
-- END OF SCRIPT
-- =============================================

PRINT 'SellPoint Full Database Created Successfully!';
GO
