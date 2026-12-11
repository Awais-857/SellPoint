# SellPoint — Software Architecture

## 1. Purpose and Status

This document describes SellPoint's software architecture, the responsibilities of its main parts, and the direction for improving maintainability.

SellPoint is a multi-vendor marketplace with two operating modes:

- **API Mode** uses the ASP.NET Core API and SQL Server.
- **Demo Mode** runs with fictional data in the browser and does not require the backend or database.

The architecture described here is the agreed direction. Some boundaries are already present, while others are intended to be introduced gradually. This document does not claim that every proposed layer, test, or separation is already implemented.

For visual design, branding, layouts, themes, accessibility, and responsive behavior, use [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md).

## 2. Overall Architecture

SellPoint follows a **modular monolith architecture with a layered backend and a gradually feature-organized frontend**.

The application remains one React frontend, one ASP.NET Core API, and one SQL Server database. Code is organized into clear responsibilities within these applications rather than split into independently deployed microservices.

This approach is appropriate for the current project because it improves separation and maintainability without adding deployment complexity or requiring a major rewrite.

High-level data flows:

- **API Mode:** React UI → frontend API services → ASP.NET Core API → application services → repositories → SQL Server.
- **Demo Mode:** React UI → Demo adapters/services → browser-local fictional data.

The frontend must never connect directly to SQL Server.

## 3. Operating Modes

### 3.1 API Mode

API Mode provides the real backend experience:

1. React components display the interface.
2. Frontend API services send HTTP requests through the configured API client.
3. ASP.NET Core controllers handle HTTP concerns.
4. Application services coordinate business operations and rules.
5. Repositories perform database access using ADO.NET and stored procedures.
6. SQL Server stores the application data.

JWT authentication and backend authorization apply in API Mode.

### 3.2 Demo Mode

Demo Mode provides an independently usable portfolio demonstration:

1. React components display the same supported user experience.
2. Demo adapters/services read and update fictional browser-local data.
3. Demo authentication uses separate simulated sessions, not fake JWTs.
4. Changes are temporary and can be reset.
5. Checkout, payments, orders, and other transaction-like actions must be clearly identified as simulated where applicable.

Demo Mode must work without the backend or database and must make **no API requests**.

### 3.3 Keeping the Modes Separate

API Mode and Demo Mode may share presentation components and common UI utilities, but their data access, authentication, and mode-specific business behavior remain separate.

For equivalent features, use a shared presentation/view component with mode-specific adapters or containers:

- The shared view owns page structure, styling, responsive behavior, common UI states, and user-facing content.
- The API adapter/container fetches backend data, manages API loading and errors, and supplies action handlers.
- The Demo adapter/container reads fictional local data, manages Demo state, and supplies simulated action handlers.
- The shared view receives prepared data and callbacks. It must not directly depend on API services, DemoProvider, authentication storage, or mode-specific business logic.

The two modes should provide equivalent UX where the underlying feature is supported in both. Do not invent Demo actions or data just to make the interfaces look identical.

## 4. Frontend Architecture

The frontend uses React 19, React Router, Vite, and Axios.

The frontend should become more feature-oriented over time. Related pages, components, hooks, and helpers should be easier to locate together, while genuinely reusable UI and utilities remain shared.

### 4.1 Main Responsibilities

- **Application layer:** application entry point, route configuration, providers, and app-wide configuration.
- **Feature areas:** customer, vendor, admin, authentication, marketplace, products, stores, cart, wishlist, checkout, and orders.
- **Shared UI:** reusable components, layouts, hooks, styles, and utilities that are not tied to one feature.
- **API data layer:** HTTP client and API-specific service implementations.
- **Demo data layer:** Demo storage, seed data, simulated sessions, and Demo-specific service implementations.
- **Theme layer:** shared theme provider, design tokens, and theme definitions.

This is a target organization, not a requirement to move all existing files at once. Improve the structure gradually as features are changed.

### 4.2 Shared Views and Feature Rules

Keep equivalent API and Demo pages visually and behaviorally consistent through shared presentation components where practical.

Shared views should not contain data-fetching logic or depend on mode-specific storage and services. They may handle local presentation state, such as whether a menu is open.

Rules that determine whether a business action is allowed—such as order cancellation eligibility—belong in reusable policies, helpers, or application services rather than being duplicated in presentation components.

Keep role experiences appropriate to each role. Customer, Vendor, and Admin pages do not need to be identical when their responsibilities differ.

## 5. Backend Architecture

The backend uses ASP.NET Core, ADO.NET, SQL Server, and stored procedures. Keep this stack unless a specific technical reason justifies discussing a change.

The intended request flow is:

**Controller → Application Service → Repository → SQL Server**

### 5.1 Controllers

Controllers handle HTTP responsibilities:

- Receive and validate requests.
- Apply authentication and authorization requirements.
- Call the appropriate application service.
- Return suitable HTTP status codes and response models.

Controllers should not contain substantial business workflows or direct database access.

### 5.2 Application Services

Application services coordinate use cases and business rules. They can call one or more repositories, enforce business policies, and prepare results for controllers.

Keep business logic out of controllers and presentation code where it can be shared and tested independently.

### 5.3 Repositories

Repositories own database access:

- Use ADO.NET for database communication.
- Execute the existing stored procedures.
- Map database results to application models.
- Keep SQL and data-access details out of controllers and application services.

Avoid introducing Entity Framework or a generic repository abstraction without a clear, demonstrated benefit.

### 5.4 Gradual Separation of DatabaseService

The existing `DatabaseService.cs` contains data-access methods for multiple marketplace areas. Extract these responsibilities into focused repositories gradually, one domain at a time.

Orders are a reasonable first candidate, followed by other areas when needed. Preserve existing stored procedures, database behavior, API endpoints, request/response contracts, and authorization behavior during these refactors.

Do not perform a large rewrite solely to achieve the target folder structure. Move direct database access from other services or middleware behind appropriate data-access boundaries as part of relevant, scoped work.

## 6. Database Architecture

SQL Server is the system of record for API Mode. Existing tables and stored procedures are part of the current application contract.

- Continue using ADO.NET and stored procedures.
- Keep database access on the backend.
- Prefer safe, targeted SQL update scripts for changes to an existing database.
- Treat the full database setup script as a fresh-database setup script if it drops and recreates the database.
- Keep database schema changes coordinated with the backend models and API contracts.

Do not rewrite the database design without identifying a concrete requirement and discussing the impact first.

## 7. Authentication and Authorization

Authentication is mode-specific:

- **API Mode:** real user authentication using JWTs, with authorization enforced by the backend.
- **Demo Mode:** fictional simulated sessions stored separately from real authentication. Never generate fake JWTs for Demo Mode.

Frontend route guards improve navigation and user experience, but they do not replace backend authorization. The API must enforce access to protected operations.

## 8. Error Handling and Security

- Return appropriate, safe error messages to clients.
- Log technical exception details on the server rather than exposing raw exception messages or sensitive information.
- Keep secrets, database credentials, and JWT signing keys out of source control and browser-exposed environment variables.
- Use HTTPS for deployed API communication.
- Validate requests and enforce authorization on the backend.
- Keep the browser disconnected from direct database access.

Improve exception handling and logging incrementally without changing established API behavior unnecessarily.

## 9. Testing Strategy

Testing should cover both operating modes and the important boundaries between them.

### Frontend

- Test shared views, components, hooks, and service behavior with Vitest.
- Test API and Demo adapters for the supported workflows they implement.
- Check that equivalent features behave consistently across modes.
- Verify that Demo Mode makes no API requests.

### Backend

- Add focused tests for application services and business rules as those layers are extracted.
- Add integration tests for API and database behavior when a suitable test database/environment is available.
- Preserve and verify API contracts during refactoring.

### Quality Checks

For relevant changes, run the available frontend tests and production build, and backend build/tests where applicable. Manually verify important user journeys, responsive layouts, and light/dark themes when the change affects them.

A successful build alone does not prove that a workflow works correctly at runtime.

## 10. Deployment

The frontend is deployed to Vercel. The backend and SQL Server support API Mode; Azure is currently used as a temporary backend hosting environment.

The public Demo Mode should remain independently usable and must not depend on Azure availability. Do not retire, replace, or modify production infrastructure without explicit approval.

## 11. Architecture and Change Rules

- Prefer small, incremental changes over broad rewrites.
- Preserve existing behavior and API/database contracts unless a change is explicitly agreed.
- Keep API Mode and Demo Mode data access and authentication separate.
- Reuse shared presentation for equivalent experiences without forcing unrelated role pages into one design.
- Keep business rules outside presentation components.
- Avoid unnecessary dependencies, microservices, CQRS, and abstractions.
- Inspect both modes before implementing a feature or fix.
- Identify API, backend, and database gaps rather than assuming feature parity.
- Test the affected workflows in both modes where supported.
- Discuss significant architecture changes before implementation.

## 12. Gradual Improvement Direction

Architecture improvements should be made as part of relevant feature work, in manageable steps:

1. Strengthen the controller, application-service, and repository boundaries, beginning with a focused area of `DatabaseService`.
2. Organize frontend code by feature gradually, without mass file moves.
3. Extend the shared-view and mode-specific-adapter pattern to equivalent pages.
4. Move shared business policies out of presentation components.
5. Expand frontend, backend, and API/Demo parity testing.
6. Keep this document, the code, and the public README aligned as the architecture evolves.

These are improvement priorities, not claims that the work has already been completed.
