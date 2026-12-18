# SellPoint — Software Architecture

## 1. Purpose and Scope

This document describes the software architecture of SellPoint, including its major components, responsibilities, data flows, operating modes and technical boundaries. It also records the architectural direction for incremental improvements.

SellPoint is a multi-vendor marketplace with two operating modes:

- **API Mode** uses the ASP.NET Core API and SQL Server.
- **Demo Mode** operates independently in the browser using fictional sample data.

The architecture combines implemented structures with agreed improvement targets. Where a separation or layer is still being introduced, it is identified as an architectural direction rather than presented as a completed implementation.

The visual identity, page layouts, role experiences, themes, responsive behavior and accessibility requirements are documented in [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md).

## 2. Architecture Overview

SellPoint follows a **modular monolith architecture**, with a layered backend and a frontend that is being organized progressively around feature areas.

The system consists of three primary application parts:

1. **React frontend** — provides the Customer, Vendor and Admin experiences.
2. **ASP.NET Core API** — handles backend requests, authentication, application operations and data access for API Mode.
3. **SQL Server database** — stores persistent application data for API Mode.

These parts are deployed and maintained as one marketplace application rather than as independently deployed microservices. This structure keeps the system understandable and avoids the operational overhead of distributed services while allowing responsibilities to remain separated within each application.

### 2.1 Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, React Router 7, Vite, Axios |
| Frontend quality | Vitest, ESLint, custom CSS linting |
| Backend | ASP.NET Core 10, C# |
| Data access | ADO.NET and stored procedures |
| Database | Microsoft SQL Server |
| API authentication | JWT |
| Password hashing | BCrypt |
| Frontend hosting | Vercel |

### 2.2 High-Level Data Flow

- **API Mode:** React interface → frontend API services → ASP.NET Core API → application services → repositories/data-access components → SQL Server.
- **Demo Mode:** React interface → Demo adapters/services → fictional browser-local data.

The browser communicates with the backend through the API. It does not connect directly to SQL Server.

### 2.3 Architecture Diagram

The diagram below summarizes the current application boundaries and the two operating modes. It is a high-level view; it does not represent every feature, controller or database object.

```mermaid
flowchart TB
    U[Customer · Vendor · Admin] --> FE[React 19 frontend<br/>React Router · shared UI]
    FE --> MODE{Selected operating mode}
    subgraph DEMO[Demo Mode]
      MODE -->|Demo| DA[Demo routes, adapters and services]
      DA --> DS[Demo state and fictional sample data<br/>Browser storage]
      DS -.-> DN[Simulated sessions and transactions]
    end
    subgraph API[API Mode]
      MODE -->|API| AS[Frontend API services · Axios]
      AS --> CTRL[ASP.NET Core API<br/>Controllers and middleware]
      CTRL --> APP[Application operations and business logic]
      APP --> DATA[Existing data-access components<br/>ADO.NET and stored procedures]
      DATA --> DB[(SQL Server)]
    end
    HOST[Vercel] -. hosts .-> FE
    FUTURE[Planned incremental improvement:<br/>extract focused repository boundaries] -.-> DATA
```

**Implementation notes:**
- Demo Mode uses browser-local fictional data and simulated sessions. It does not call the API or connect to SQL Server.
- API Mode sends requests from frontend API services to the ASP.NET Core API. The browser never connects directly to SQL Server.
- The backend currently uses existing data-access components, including `DatabaseService.cs`. Dedicated repository boundaries are an incremental improvement, not a fully completed layer. The dashed note represents that planned direction.
- Vercel hosts the frontend; the API and SQL Server are separate backend components used by API Mode.

## 3. Operating Modes

### 3.1 API Mode

API Mode provides backend-powered application workflows:

1. React components render the user interface.
2. Frontend API services send HTTP requests through the configured API client.
3. ASP.NET Core controllers receive requests and handle HTTP concerns.
4. Application services coordinate use cases and business rules.
5. Repositories or the existing data-access components execute database operations through ADO.NET and stored procedures.
6. SQL Server stores and returns persistent application data.

Real user authentication uses JWTs, and access to protected operations is enforced by the backend.

### 3.2 Demo Mode

Demo Mode provides an independently usable demonstration of supported marketplace workflows:

1. React components render the application interface.
2. Demo adapters and services read and update fictional browser-local data.
3. Authentication is represented by simulated sessions, separate from real API authentication.
4. Changes are temporary and can be reset to the sample state.
5. Checkout, payment-related and other transaction-like operations are simulations, not real financial or fulfilment transactions.

Demo Mode does not require the API or SQL Server and makes no API requests. The public demonstration therefore remains usable independently of any hosted API or database.

### 3.3 Relationship Between the Modes

API Mode and Demo Mode share the React application and, where practical, presentation components. Their data sources, authentication mechanisms and mode-specific operations remain separate.

For features supported in both modes, the application presents a consistent user experience while using the appropriate mode-specific adapter. Demo Mode uses fictional browser-local data and simulated operations; it does not reproduce backend capabilities that are unavailable in the demonstration environment.

A shared presentation component is responsible for page structure, styling, responsive behavior, common visual states and user-facing content. The corresponding mode-specific adapter or container supplies prepared data, loading and error states, and action handlers:

- The **API adapter/container** communicates with backend services and translates API results into the data expected by the view.
- The **Demo adapter/container** reads fictional local data, manages Demo state and supplies simulated actions.
- The **shared view** presents the supplied data and invokes callbacks. It is independent of API services, Demo storage and authentication implementation details.

This separation allows the two modes to share presentation without coupling their data or authentication behavior.

## 4. Frontend Architecture

The frontend is built with React 19, React Router 7, Vite and Axios. Its organization combines application-wide infrastructure, role-based feature areas and reusable shared components.

### 4.1 Main Areas of Responsibility

| Area | Responsibility |
|---|---|
| Application layer | Entry point, route configuration, providers and application-wide configuration |
| Feature areas | Customer, Vendor, Admin, authentication, marketplace, products, stores, cart, wishlist, checkout and orders |
| Shared UI | Reusable components, layouts, hooks, styles and general utilities |
| API data layer | HTTP client and API-specific service implementations |
| Demo data layer | Demo storage, sample data, simulated sessions and Demo-specific service implementations |
| Theme layer | Shared theme provider, design tokens and theme definitions |

The frontend is moving toward a feature-oriented structure in which related pages, components, hooks and helpers are grouped by responsibility. This is an incremental direction; it does not imply that every existing file has already been reorganized.

### 4.2 Shared Views and Business Rules

Shared presentation components provide consistent interfaces for equivalent API and Demo features. They may manage local presentation state, such as whether a menu is open, but they do not own mode-specific data access or authentication.

Business rules that determine whether an operation is allowed—for example, order cancellation eligibility—belong in reusable policies, helpers or application services rather than being duplicated in presentation components.

Customer, Vendor and Admin experiences retain role-specific layouts and workflows because their responsibilities differ.

## 5. Backend Architecture

The backend uses ASP.NET Core, ADO.NET, SQL Server and stored procedures. This stack is the established data-access approach for SellPoint.

The intended request-processing flow is:

**Controller → Application Service → Repository → SQL Server**

The separation of these responsibilities is being strengthened incrementally. Existing data-access code is not assumed to have already been fully extracted into dedicated repositories.

### 5.1 Controllers

Controllers form the HTTP boundary of the API. They receive requests, apply authentication and authorization requirements, invoke the appropriate application operation, and return suitable HTTP status codes and response models.

Substantial business workflows and direct database operations belong outside controllers.

### 5.2 Application Services

Application services coordinate application use cases and business rules. They can work with one or more repositories, enforce business policies and prepare results for the API layer.

This layer provides a location for business behavior that can be shared and tested independently of HTTP and presentation concerns.

### 5.3 Repositories and Data Access

Repositories own database communication. The established approach uses ADO.NET to execute SQL Server stored procedures and map database results to application models.

This keeps SQL and data-access details out of controllers and application-service workflows as the repository boundary is introduced.

### 5.4 Existing DatabaseService Separation

The existing DatabaseService.cs contains data-access methods for multiple marketplace areas. The architectural direction is to extract these responsibilities into focused repositories gradually, one domain at a time.

Orders are a suitable initial area, followed by other domains when relevant changes provide a practical opportunity. This evolution preserves existing stored procedures, database behavior, API endpoints, request/response contracts and authorization behavior.

The chosen approach favors incremental separation over a broad rewrite. Direct database access in other services or middleware can be moved behind suitable data-access boundaries as part of focused changes.

## 6. Database Architecture

SQL Server is the persistent system of record for API Mode. Its existing tables and stored procedures form part of the current application contract.

The database architecture is characterized by:

- ADO.NET for backend database communication.
- Stored procedures for established data operations.
- Backend-only access to the database.
- Coordination between schema changes, backend models and API contracts.
- Targeted SQL update scripts for changes to an existing database.

The full database setup script is intended for fresh database setup where its behavior is destructive. It drops and recreates SellPoint_db; it is not a migration script for an existing database. Changes to an existing installation require a separately reviewed, targeted migration.

## 7. Authentication and Authorization

Authentication differs by operating mode:

- **API Mode:** real user authentication using JWTs, with authorization enforced by the ASP.NET Core backend.
- **Demo Mode:** fictional simulated sessions stored separately from real authentication. Demo sessions do not use fake JWTs.

Frontend route guards support navigation and user experience, but they are not a security boundary. The API remains responsible for enforcing access to protected operations and resources.

## 8. Error Handling and Security

The application uses the following security and error-handling boundaries:

- API responses provide appropriate client-facing errors without exposing raw server exception details.
- Technical exception details are logged on the server rather than returned to clients.
- Database credentials and JWT signing keys remain outside source control and browser-exposed frontend variables.
- Deployed API communication uses HTTPS.
- The backend validates requests and enforces authorization for protected operations.
- The browser has no direct database connection.

Exception handling and logging are improved incrementally while preserving established API behavior where possible.

## 9. Testing and Quality Assurance

Testing covers the two operating modes and the boundaries between frontend, backend and database responsibilities.

### 9.1 Frontend

Frontend tests use Vitest and cover shared views, components, hooks and service behavior. API and Demo adapters are tested for the workflows they support.

Important quality checks include equivalent behavior for features available in both modes and verification that Demo Mode makes no API requests.

### 9.2 Backend

Focused tests are introduced for application services and business rules as those boundaries are extracted. API and database integration tests are appropriate where a suitable test database and environment are available.

API contracts are verified during backend refactoring to identify unintended changes to existing consumers.

### 9.3 Release Checks

For relevant changes, quality checks include available frontend tests, a production frontend build, and backend builds or tests where applicable. Manual verification covers important user journeys, responsive layouts and light/dark themes when affected.

A successful build or automated test run is evidence for the checks it executes; it does not by itself establish that every workflow works correctly at runtime.

## 10. Deployment Architecture

The frontend is deployed to Vercel. API Mode uses the ASP.NET Core API and SQL Server, which may be hosted separately from the frontend.

The public Demo Mode is served by the frontend and remains usable without a hosted API or database. Retiring or changing a backend hosting environment does not affect the Demo Mode architecture, provided the public frontend remains configured for Demo Mode.

## 11. Architectural Constraints and Evolution

The following constraints describe the technical boundaries of the current system:

- SellPoint remains a modular monolith with one React frontend, one ASP.NET Core API and one SQL Server database.
- API Mode and Demo Mode retain separate data-access and authentication implementations.
- The frontend accesses persistent data through the API, never through a direct SQL Server connection.
- ADO.NET and stored procedures remain the established backend data-access approach.
- Business rules are kept outside presentation components.
- Customer, Vendor and Admin retain role-appropriate experiences while sharing common design and presentation patterns where suitable.
- Additional services, dependencies and abstractions require a clear technical benefit; microservices, CQRS and Entity Framework are not part of the current architecture.

Architectural improvements are introduced incrementally as relevant features are changed. This approach preserves application behavior and API/database contracts while improving separation and testability.

## 12. Future Architecture Improvements

The following items describe the planned direction, not a claim that the work is complete:

1. Strengthen controller, application-service and repository boundaries, beginning with a focused area of DatabaseService.cs.
2. Organize frontend code by feature as related areas are maintained.
3. Extend shared-view and mode-specific-adapter patterns to equivalent pages.
4. Move reusable business policies out of presentation components.
5. Expand frontend, backend and API/Demo parity testing.
6. Keep the architecture description aligned with the implementation as these changes are completed.
