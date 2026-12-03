# SELLPOINT – Multi‑Vendor Marketplace
![SellPoint Banner](./banner.png)
A full‑stack e‑commerce platform where multiple vendors can register, list products,
and manage orders. Customers can browse, purchase, and track orders – all in one
marketplace.

**Live Demo:** [SellPoint](https://sell-point-seven.vercel.app/)

## FEATURES

- **Multi-Vendor System**
  Vendors register, upload documents, and get admin approval.

- **Customer Dashboard**
  Order history, order tracking, reviews.

- **Shopping Cart**
  Multi-vendor checkout with address management.

- **Vendor Dashboard**
  Product management, order fulfillment, revenue analytics.

- **Admin Panel**
  Vendor approval, category management, sales reports (CSV), dispute resolution.

- **Review System**
  Customers review delivered products; admin approves them.

## TECH STACK

### Frontend
  - React 19
  - React Router 7
  - Axios
  - CSS (custom)

### Backend
  - ASP.NET Core 10
  - JWT Authentication
  - SQL Server
  - BCrypt for password hashing

### Database
  - Microsoft SQL Server
  - Stored Procedures for all data operations

## LOCAL DEVELOPMENT SETUP

### Prerequisites
- Node.js 24 or later
- .NET 10 SDK
- SQL Server (local or reachable from the backend machine)

### Database
1. Create the `SellPoint_db` database.
2. Run `database/SellPoint_Full_Database.sql` against it.
3. Configure the backend connection string using .NET User Secrets (instructions below).

### Backend configuration (local development)

The backend reads its database connection string from
`ConnectionStrings:DefaultConnection` and its JWT signing key from `Jwt:Key`.
Do not put credentials or signing keys in tracked `appsettings.json` files.

The backend project already has a `UserSecretsId` configured in its project file,
so you do not need to initialize User Secrets again after cloning this repository.
If you are setting this up in a different project that does not have a
`UserSecretsId`, run `dotnet user-secrets init` once from that project directory.

From the backend project directory:

```powershell
cd Backend/SellPoint.API
dotnet user-secrets set "ConnectionStrings:DefaultConnection" "YOUR_SQL_SERVER_CONNECTION_STRING"
dotnet user-secrets set "Jwt:Key" "YOUR_RANDOM_SECRET_KEY_AT_LEAST_32_CHARACTERS_LONG"
dotnet restore
dotnet run
```

Replace both placeholder values locally. Do not commit them or paste them into issues or chat.
User Secrets are stored outside the repository on your development machine and are loaded automatically in Development because the project has a `UserSecretsId`.

For Windows Authentication, a connection string commonly uses
`Trusted_Connection=True`; the backend process must have permission to access the SQL Server.
For SQL Server Authentication, use `User ID=...` and `Password=...` and store the complete string only in User Secrets.
Use a trusted TLS certificate in production; do not carry development-only certificate bypass settings into production.

The backend uses ASP.NET Core configuration, so deployment environment variables can override these settings:
- `ConnectionStrings__DefaultConnection`
- `Jwt__Key`
- `Jwt__Issuer`
- `Jwt__Audience`

### Frontend configuration (local development)

From the frontend project directory:

```powershell
cd Frontend/sellpoint-react
npm ci
npm run dev
```

Create an untracked `.env.local` file in `Frontend/sellpoint-react`.

Demo Mode (no backend or SQL Server required):

```env
VITE_DATA_MODE=demo
```

API Mode (requires the backend to be running):

```env
VITE_DATA_MODE=api
VITE_API_URL=https://localhost:7215/api
VITE_ENABLE_PASSWORD_RESET=true
```

Use the actual API URL printed by `dotnet run`. Vite variables are included in browser code, so only public configuration such as the API base URL and feature flags belongs here. Never put database credentials, JWT signing keys, or other secrets in a `VITE_*` variable.

Vite normally serves the frontend at `http://localhost:5173`. The backend's CORS policy must allow that origin for local API Mode.

### Testing and production build

```powershell
npm test
npm run build
npm run preview
```

The production frontend build is written to `Frontend/sellpoint-react/dist`.

### Configuration by environment

- **Local development:** frontend `.env.local`; backend .NET User Secrets.
- **GitHub repository:** commit safe defaults and documentation only. Keep `.env.local`, appsettings.Development.json, connection strings with credentials, and signing keys out of Git.
- **GitHub Actions:** use GitHub Actions secrets only for workflows that genuinely need credentials (for example, deployment). The current tests use Demo Mode and do not need database credentials.
- **Production:** set frontend public variables in the frontend hosting provider; set backend connection strings and JWT signing settings in the backend hosting provider's secret configuration or a vault such as Azure Key Vault. The browser must call the public API URL; it must never connect directly to SQL Server.

## LICENSE

This project was created for academic and portfolio purposes. No commercial license.

## CONTACT
- [Awais Iqbal](https://github.com/Awais-857)
- [LinkedIn](https://www.linkedin.com/in/awais-iqbal-hi/)
