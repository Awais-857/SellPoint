# SellPoint — Full-Stack Multi-Vendor Marketplace

![SellPoint Banner](./banner.png)

SellPoint is a modern, full-stack multi-vendor marketplace with dedicated Customer, Vendor and Admin experiences. Built with React 19, ASP.NET Core 10 and Microsoft SQL Server, it brings together product discovery, multi-vendor shopping, store management and marketplace administration.

**Live Demo:** [Open SellPoint](https://sell-point-seven.vercel.app/)

## Screenshots

Explore selected screens from SellPoint's three role-based experiences. The screenshots show key customer shopping journeys and vendor and administrator management workflows.

### Customer Experience

<table>
  <tr>
    <td width="33%">
      <img src="docs/assets/Screenshots/Homepage_light%20featured%20products.png" alt="Customer marketplace homepage showing featured products" width="100%">
      <p align="center"><strong>Marketplace Homepage</strong></p>
    </td>
    <td width="33%">
      <img src="docs/assets/Screenshots/Products_light%20with%20notification.png" alt="Customer product catalogue with a notification displayed" width="100%">
      <p align="center"><strong>Product Catalogue</strong></p>
    </td>
    <td width="33%">
      <img src="docs/assets/Screenshots/Stores_light.png" alt="Customer store discovery page" width="100%">
      <p align="center"><strong>Store Discovery</strong></p>
    </td>
  </tr>
  <tr>
    <td width="33%">
      <img src="docs/assets/Screenshots/Cart_light.png" alt="Customer shopping cart with selected products" width="100%">
      <p align="center"><strong>Shopping Cart</strong></p>
    </td>
    <td width="33%">
      <img src="docs/assets/Screenshots/Wishlist_light.png" alt="Customer wishlist showing saved products" width="100%">
      <p align="center"><strong>Wishlist</strong></p>
    </td>
    <td width="33%">
      <img src="docs/assets/Screenshots/Products_dark%20with%20notification.png" alt="Customer product catalogue in dark mode with a notification displayed" width="100%">
      <p align="center"><strong>Product Catalogue — Dark Mode</strong></p>
    </td>
  </tr>
</table>

### Vendor Experience

<table>
  <tr>
    <td width="33%">
      <img src="docs/assets/Screenshots/Vendor_light%20Product%20Management.png" alt="Vendor product management screen" width="100%">
      <p align="center"><strong>Product Management</strong></p>
    </td>
    <td width="33%">
      <img src="docs/assets/Screenshots/Vendor_light%20PDF%20Sales%20Report%20Generation.png" alt="Vendor sales report generation screen" width="100%">
      <p align="center"><strong>PDF Sales Report</strong></p>
    </td>
    <td width="33%">
      <img src="docs/assets/Screenshots/Vendor_dark%20Revenue%20Overview.png" alt="Vendor revenue overview dashboard in dark mode" width="100%">
      <p align="center"><strong>Revenue Overview — Dark Mode</strong></p>
    </td>
  </tr>
</table>

### Admin Experience

<table>
  <tr>
    <td width="33%">
      <img src="docs/assets/Screenshots/Admin_light%20Vendor%20Management.png" alt="Admin vendor management screen" width="100%">
      <p align="center"><strong>Vendor Management</strong></p>
    </td>
    <td width="33%">
      <img src="docs/assets/Screenshots/Admin_light%20Category%20Management.png" alt="Admin marketplace category management screen" width="100%">
      <p align="center"><strong>Category Management</strong></p>
    </td>
    <td width="33%">
      <img src="docs/assets/Screenshots/Admin_light%20Order%20Managemen.png" alt="Admin order management screen" width="100%">
      <p align="center"><strong>Order Management</strong></p>
    </td>
  </tr>
  <tr>
    <td width="33%">
      <img src="docs/assets/Screenshots/Admin_light%20Payments%20and%20Refunds%20Mangement.png" alt="Admin payments and refunds management screen" width="100%">
      <p align="center"><strong>Payments &amp; Refunds</strong></p>
    </td>
    <td width="33%">
      <img src="docs/assets/Screenshots/Admin_light%20Coupons%20Mangement.png" alt="Admin coupon management screen" width="100%">
      <p align="center"><strong>Coupon Management</strong></p>
    </td>
    <td width="33%">
      <img src="docs/assets/Screenshots/Admin_light%20CSV%20Export.png" alt="Admin report data export to CSV" width="100%">
      <p align="center"><strong>CSV Export</strong></p>
    </td>
  </tr>
  <tr>
    <td width="33%">
      <img src="docs/assets/Screenshots/Admin_light%20PDF%20Report%20Generation.png" alt="Admin PDF report generation screen" width="100%">
      <p align="center"><strong>PDF Report Generation</strong></p>
    </td>
    <td width="33%">
      <img src="docs/assets/Screenshots/Admin_dark%20Vendor%20Management.png" alt="Admin vendor management screen in dark mode" width="100%">
      <p align="center"><strong>Vendor Management — Dark Mode</strong></p>
    </td>
    <td width="33%">
      <img src="docs/assets/Screenshots/Admin_dark%20Reports.png" alt="Admin marketplace reports screen in dark mode" width="100%">
      <p align="center"><strong>Reports — Dark Mode</strong></p>
    </td>
  </tr>
</table>

## Overview

SellPoint provides separate experiences for three roles:

- **Customers** discover products and stores, manage wishlists and shopping carts, place orders, and manage their accounts.
- **Vendors** manage their stores, products and order fulfilment, with access to relevant business information.
- **Administrators** oversee marketplace operations, including vendor management, catalogue administration, reviews, orders, payments, returns, disputes and reports.

The application supports two operating modes:

- **Demo Mode** runs independently in the browser with fictional sample data and simulated sessions. It does not require the backend or SQL Server, and its transactions are demonstrations rather than real purchases or payments.
- **API Mode** connects the React frontend to the ASP.NET Core API and SQL Server for backend-powered workflows.

The two modes share the application’s visual experience where features are supported, while keeping their data handling and authentication mechanisms separate.

## Main Features

### Customer
- Browse and search marketplace products and stores.
- Explore product categories, product details and available product information.
- Manage a wishlist and multi-vendor shopping cart.
- Complete the supported checkout and order workflow.
- Manage profile information, delivery addresses, orders, reviews, returns and notifications.

### Vendor
- Manage vendor store information and product listings.
- Review and process relevant customer orders.
- Access vendor dashboard information and sales-related reports.

### Administrator
- Manage vendor approvals and marketplace categories.
- Review and moderate customer reviews.
- Monitor orders, payments and return requests.
- Manage coupons and resolve customer disputes.
- View marketplace reports and operational summaries.

Feature availability and data may differ between API Mode and Demo Mode. Demo content is fictional and is provided to demonstrate supported workflows.

## Technology Stack

| Area | Technologies |
|---|---|
| Frontend | React 19, React Router 7, Vite, Axios |
| Frontend testing and quality | Vitest, ESLint, custom CSS linting |
| Backend | ASP.NET Core 10, C# |
| Data access | ADO.NET and SQL Server stored procedures |
| Database | Microsoft SQL Server |
| Authentication | JWT (API Mode), simulated sessions (Demo Mode) |
| Password hashing | BCrypt |
| Frontend hosting | Vercel |

## Architecture

SellPoint uses a **modular monolith**: one React frontend, one ASP.NET Core API and one SQL Server database. The frontend communicates with the backend through API services; the backend handles business operations and database access.

[![SellPoint architecture diagram](docs/assets/architecture.svg)](docs/ARCHITECTURE.md)

- [Software Architecture](docs/ARCHITECTURE.md) describes the system structure, operating modes, frontend and backend responsibilities, database access, authentication, security, testing and deployment.
- [Design System and UX Specification](docs/DESIGN_SYSTEM.md) documents the approved brand, visual language, role-specific experiences, layouts, themes, responsive behavior and accessibility requirements.

## Demo Instructions

1. Open the [SellPoint Live Demo](https://sell-point-seven.vercel.app/). The public deployment opens directly in the Customer storefront in Demo Mode.
2. Explore the marketplace using fictional sample data and a simulated Customer session.
3. Use **Switch demo role** in the Demo controls to open the role-selection screen and choose Vendor or Admin. Vendor Demo also lets you choose a sample vendor account.
4. Use the Demo controls to switch roles or reset the sample data when available.

Demo Mode uses fictional sample data stored in your browser. Checkout, payment-related and other transaction-like operations are simulated; no real payment, purchase or shipment is processed. The demonstration works independently of the backend and database.

## Local Development Setup

### Prerequisites

- Node.js 26.x.
- .NET 10 SDK.
- Microsoft SQL Server for API Mode.
- A SQL Server client such as SQL Server Management Studio (SSMS), or sqlcmd.

Demo Mode requires only the frontend prerequisites.

### 1. Database setup (API Mode only)

The full setup script is located at:

**Database/SellPoint_Full_Database.sql**

**Important:** This is a fresh-install script. It drops the existing database named SellPoint_db, if present, and creates it again. Running it will permanently replace the data in that database. Use it only for a new or disposable development database after confirming that no data needs to be kept. Do not run it against an existing database that contains data you want to preserve.

Open the script in SSMS or execute it with sqlcmd. Run the complete script as a single setup operation and keep its GO batch separators intact. The script creates SellPoint_db; a separate manual database-creation step is not required.

For an existing database, use only a reviewed, targeted migration that matches the required change. The full setup script is not an existing-database migration.

### 2. Backend configuration (API Mode only)

The backend reads its connection string from ConnectionStrings:DefaultConnection and its JWT signing key from Jwt:Key. Do not store credentials or signing keys in tracked appsettings.json files.

The backend project already has a UserSecretsId configured. From the backend project directory:

~~~powershell
cd Backend/SellPoint.API
dotnet user-secrets set "ConnectionStrings:DefaultConnection" "YOUR_SQL_SERVER_CONNECTION_STRING"
dotnet user-secrets set "Jwt:Key" "YOUR_RANDOM_SECRET_KEY_AT_LEAST_32_CHARACTERS_LONG"
dotnet restore
dotnet run
~~~

Replace the placeholder values locally. Do not commit them or share them in issues or chat. User Secrets are stored outside the repository and are loaded automatically in Development.

For Windows Authentication, a connection string commonly uses Trusted_Connection=True; the backend process must have permission to access SQL Server. For SQL Server Authentication, use User ID and Password and store the complete connection string only in User Secrets.

The backend can also read these settings from environment variables when they are supplied by the environment:

- ConnectionStrings__DefaultConnection
- Jwt__Key
- Jwt__Issuer
- Jwt__Audience

When running outside local development, use a trusted TLS certificate. Do not carry development-only certificate bypass settings into a production environment.

### 3. Frontend configuration

From the frontend project directory:

~~~powershell
cd Frontend/sellpoint-react
npm ci
npm run dev
~~~

Create an untracked .env.local file in Frontend/sellpoint-react.

For **Demo Mode** (no backend or SQL Server required):

~~~env
VITE_DATA_MODE=demo
~~~

For **API Mode** (requires the backend to be running):

~~~env
VITE_DATA_MODE=api
VITE_API_URL=https://localhost:7215/api
VITE_ENABLE_PASSWORD_RESET=true
~~~

Use the actual API URL printed by dotnet run. Vite variables are included in browser code, so only public configuration such as the API base URL and feature flags belongs in VITE_* variables. Never place database credentials, JWT signing keys or other secrets in frontend environment variables.

Vite normally serves the frontend at http://localhost:5173. The backend CORS policy must allow that origin for local API Mode.

### 4. Testing and production build

From Frontend/sellpoint-react:

~~~powershell
npm test
npm run build
npm run preview
~~~

The production frontend build is written to Frontend/sellpoint-react/dist.

### Configuration by environment

- **Local development:** frontend .env.local; backend .NET User Secrets.
- **GitHub:** commit safe defaults and documentation only. Keep .env.local, appsettings.Development.json, credential-bearing connection strings and signing keys out of source control.
- **GitHub Actions:** use repository secrets only for workflows that genuinely require credentials. The current frontend checks use Demo Mode and do not require database credentials.
- **Public deployment:** the Vercel deployment runs Demo Mode and does not require a hosted API, database or `VITE_API_URL`. API Mode is retained for local development and testing, with the frontend connecting to the locally configured ASP.NET Core API. The browser communicates with the API and never connects directly to SQL Server.

## Project Status

SellPoint is a personal software project maintained as a portfolio demonstration. Its public deployment showcases Demo Mode, while API Mode is retained for local development and testing. The repository documents both the current implementation and planned improvements; a documented design or architectural target should not be interpreted as proof that it has already been implemented or tested.

## License

All rights are reserved by the project author. The repository is public for viewing and portfolio evaluation; it is not offered as an open-source project or as software for others to deploy or redistribute. See [LICENSE](LICENSE) for the full terms.

## Contact

- [Awais Iqbal — GitHub](https://github.com/Awais-857)
- [LinkedIn](https://www.linkedin.com/in/awais-iqbal-hi/)
