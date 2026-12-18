# SellPoint — Design Specification

**Document type:** Design System and User Experience Specification  
**Project:** SellPoint — Multi-Vendor Marketplace  
**Version:** 1.4 (Customer page layout and notification dropdown decisions approved)  
**Status:** Approved

---

## 1. Overall Design Direction

SellPoint uses a modern, clean marketplace design with a SaaS-style dashboard experience.

The Customer-facing area should feel like a professional online shopping platform, while Vendor and Admin areas should feel like structured management workspaces.

All three experiences share the same visual language, branding and design system, while their layouts are optimized for their different purposes.

### 1.1 Customer Storefront

The Customer storefront should provide a complete marketplace shopping journey, emphasizing:
- Product and store discovery.
- Attractive and informative product cards.
- Promotional sections using supported data.
- Clear navigation and prominent search.
- Product details and store information.
- Wishlist, cart and checkout workflows.
- Consistent customer account experiences.

### 1.2 Vendor and Admin Dashboards

The management dashboards should emphasize:
- Structured layouts.
- Clear data presentation.
- Efficient navigation.
- Reusable interface components.
- Professional management workflows.
- Consistent information hierarchy.

### 1.3 Visual Inspiration

The following references helped establish the original design direction:
- Kala Land (Dribbble) — Customer storefront inspiration.
- [Modernize Next.js Admin Template — MUI Store](https://mui.com/store/items/modernize-admin-dashboard/) — Dashboard design inspiration.
- [Dribbble Marketplace Designs](https://dribbble.com/tags/temu) — Marketplace layout inspiration.
- Dashboard wireframe and UI kit reference — Dashboard layout inspiration.

These are visual references, not templates that must be copied.

---

## 2. Color System

Blue is SellPoint's confirmed primary brand color.

### 2.1 Primary Palette

| Color | Hex Code | Usage |
|---|---|---|
| Primary | `#2563EB` | Primary buttons, links and selected navigation |
| Hover | `#1D4ED8` | Hover states for primary actions |
| Soft Blue | `#DBEAFE` | Subtle highlights and selected backgrounds |
| Dark Text | `#0F172A` | Main headings and important text |
| Muted Text | `#64748B` | Secondary information |

### 2.2 Neutral Palette

| Color | Hex Code | Usage |
|---|---|---|
| White | `#FFFFFF` | Cards, panels and main content surfaces |
| Light Background | `#F8FAFC` | Main page backgrounds |
| Light Grey | `#F1F5F9` | Secondary sections and surfaces |
| Border Grey | `#E2E8F0` | Borders and dividers |
| Medium Grey | `#94A3B8` | Less prominent interface elements |
| Dark Slate | `#334155` | Supporting dark text |

### 2.3 Color Usage Guidelines

- Blue: Primary buttons, links, selected navigation and important actions.
- White: Cards, panels and main content surfaces.
- Light grey: Page backgrounds and secondary sections.
- Dark slate: Headings and important text.
- Grey: Borders, dividers and less important information.

Use colors consistently throughout the application. Avoid unrelated accent colors without a clear design purpose.

---

## 3. Light and Dark Themes

SellPoint supports light and dark themes through shared design tokens.

### 3.1 Confirmed Theme Decisions

| Setting | Decision |
|---|---|
| Default theme | Light |
| Additional theme | Dark |
| Theme preference | Persist across visits |
| Theme switcher | User menu or topbar |

The light theme is the default for new visitors. Users should be able to switch between light and dark themes.

### 3.2 Theme Consistency

Both themes must maintain consistent:
- Text hierarchy.
- Primary brand identity.
- Card styling.
- Borders and backgrounds.
- Buttons and form controls.
- Status badges.
- Focus and hover states.

The dark theme uses dedicated theme-token values rather than a direct inversion of light-theme colors.

The logo must remain readable in both themes. Use a suitable theme-aware treatment while preserving the logo's identity and proportions.

---

## 4. Typography and Spacing

### 4.1 Typography

Use **Inter** as the primary font throughout SellPoint.

| Element | Specification |
|---|---|
| Page heading | 24–30px, semibold |
| Section heading | 18–20px, semibold |
| Card heading | 15–16px, semibold |
| Body text | 14–15px |
| Secondary text | 12–13px |
| Small labels | 12px |

Maintain a consistent typography hierarchy across Customer, Vendor and Admin pages.

### 4.2 Spacing

Use a consistent spacing scale based on 4px:

`4, 8, 12, 16, 20, 24, 32, 40, 48`

Use consistent spacing for cards, forms, tables, dashboard sections, navigation, page containers and modals.

---

## 5. Shared Components

Create reusable components instead of designing every page independently.

### 5.1 Component Guidelines

| Component | Purpose |
|---|---|
| Buttons | Primary, secondary, outline, danger and text |
| Form fields | Inputs, selects, textareas and validation |
| Cards | Product, statistics and information cards |
| Tables | Consistent data display and actions |
| Badges | Order, payment, product and account statuses |
| Modals | Confirmations and important actions |
| Dropdowns | Menus and filters |
| Alerts | Success, warning, error and information |
| Pagination | Consistent navigation through records |
| Empty states | Helpful messages when no records exist |
| Loading states | Skeletons and loading indicators |

### 5.2 Consistency Requirements

Shared components should have consistent typography, colors, spacing, borders, shadows, hover states, focus states and responsive behavior.

Use shared components wherever practical.

**Functional integrity:** Presentation changes preserve existing component functionality and business behavior.

---

## 6. Semantic Status Badges

Use consistent semantic colors throughout the application. These colors are visual conventions; they must not change underlying status values or business workflows.

- **Success — Green:** Approved, Delivered, Paid, Active.
- **Pending — Amber:** Pending, Under Review, Processing.
- **Error or Rejection — Red:** Rejected, Failed, Cancelled.
- **Informational — Blue:** Shipped, Published, Refunded.
- **Neutral — Grey:** Draft, Inactive, Archived.

Map actual SellPoint status values to the appropriate visual categories during implementation.

Status badges should use readable text, maintain sufficient contrast, remain consistent across pages and communicate status without relying exclusively on color.

---

## 7. Navigation and Layouts

### 7.1 Customer Storefront Homepage

The Customer homepage is the main entry point to the marketplace. It should help visitors discover products and stores and encourage shopping. It must be a dedicated marketplace homepage, not merely a role-selection screen or product listing.

Recommended homepage sections:

1. **Marketplace header**
   - SellPoint logo.
   - Main navigation.
   - Prominent product search.
   - Account access.
   - Wishlist.
   - Shopping cart with item count.

2. **Promotional hero**
   - Attractive promotional banner.
   - Short headline and supporting text.
   - Clear call-to-action leading to product browsing or a relevant category.
   - Use existing demo content and assets where suitable.

3. **Shop by category**
   - Visually distinct category cards or tiles.
   - Category name and suitable image or icon.
   - Selecting a category opens the product catalogue with that category selected.

4. **Featured products**
   - Product image, name, price, rating and store information where available.
   - Wishlist and add-to-cart actions where supported.

5. **Promotions and special offers**
   - Display suitable existing demo coupons or promotional information.
   - Make eligibility and discount information clear.
   - Do not imply that a promotion is valid if the underlying data does not support it.

6. **Featured stores**
   - Show selected vendors as marketplace stores.
   - Display available store name, branding or image and description.
   - Provide a way to explore each store's products.

7. **New arrivals**
   - Display recently added products using available product data.

8. **Footer**
   - Useful navigation links.
   - Customer account and shopping links.
   - Relevant marketplace information.
   - Keep the footer focused on marketplace navigation and project information; do not add a site-wide Demo or fictional-data notice.

Only display sections when suitable data is available. Do not invent business information or fill unsupported sections with fabricated content. Keep the homepage balanced and avoid excessive promotional clutter.

### 7.2 Customer Header and Navigation

The Customer header should be clean and shopping-focused.

Primary navigation:
- Home.
- Shop.
- Categories.
- Stores.

The header should also provide:
- A prominent search field.
- Wishlist access.
- Shopping cart access with item count.
- An account menu.

The account menu should provide access to supported customer areas:
- Profile.
- Addresses.
- Orders.
- Reviews.
- Returns.
- Notifications.
- Theme preference.

Keep Demo Controls out of the Customer Account menu. In Demo Mode, provide a separate Demo dropdown in the shared Customer header; do not display it in API Mode.

Avoid placing every account destination as a separate link in the main header. Keep the main navigation focused on product discovery.

On smaller screens, use a compact and usable mobile layout. Search, cart and account access must remain easy to reach.

### 7.3 Product Catalogue and Discovery

The Shop page is the main product-browsing experience. It should include:
- Page title and product result count.
- Search.
- Category selection.
- Sorting.
- Available product filters.
- Product grid.
- Pagination or the existing supported loading pattern.

**Desktop:**
- Product filters in a left sidebar.
- Product results in a responsive grid.
- Search and sorting controls above results.
- Sidebar may remain sticky when enough vertical space is available.

**Tablet and mobile:**
- Do not leave a long filter panel permanently occupying the page.
- Provide a clear Filters & Sort control.
- Open filters in a drawer, modal or compact collapsible panel.
- Make Apply and Clear actions easy to find.
- Allow the user to close the panel without losing page context.
- Give product results most of the available screen space.

Filters must remain usable at intermediate viewport widths as well as common mobile sizes. Avoid breakpoint gaps that cause desktop filter layouts to overflow or cover content.

### 7.4 Product Cards

Product cards should present important shopping information without looking crowded.

Where existing data supports it, display:
- Product image.
- Product name.
- Vendor or store name.
- Rating and review count.
- Current price.
- Original price or discount when applicable.
- Availability or relevant product status.
- Wishlist action.
- Add-to-cart action.

Use consistent image proportions and card alignment. Provide clear product navigation, visible hover and keyboard-focus states, and accessible names for icon-only actions.

Do not display fake ratings, discounts or stock information.

### 7.5 Product Details

The product details page should make it easy to understand a product and decide whether to add it to the cart.

Recommended content:
- Product image gallery.
- Product name.
- Rating and review information.
- Price and supported discount information.
- Availability.
- Product description.
- Available variants or options, where supported.
- Quantity selection.
- Add-to-cart action.
- Vendor/store information.
- Product reviews.
- Related products where suitable data exists.

On desktop, use a balanced gallery-and-information layout. On mobile, stack content in a logical order and keep the main purchase action easy to access.

Do not invent product options or business rules unsupported by the application.

### 7.6 Store Discovery and Store Pages

Make vendors discoverable as stores, not only as names shown on product cards.

Store discovery should display available stores using existing vendor data.

A store page should present available information such as:
- Store name and branding.
- Store description.
- Store products.
- Relevant product filters or sorting where supported.

Only show information that exists in the application or demo data. Do not create unsupported vendor features merely to make a page look complete.

### 7.7 Shopping Cart and Checkout

The cart and checkout experience should be clear, trustworthy and consistent with the storefront.

**Cart:**
- Product image and name.
- Vendor/store information.
- Selected options where supported.
- Quantity controls.
- Item price and subtotal.
- Remove action.
- Order total.
- Clear checkout action.
- Helpful empty-cart state.

**Checkout:**
- Clear order summary.
- Supported delivery/address selection.
- Available payment method selection.
- Existing supported order fields.
- Clear final order action.

Demo Mode must clearly communicate that checkout is simulated. No real payment, shipping or financial transaction should be implied.

Preserve existing checkout and order business rules.

### 7.8 Customer Account Experience

Customer account pages should feel like connected parts of the same marketplace.

Provide consistent page headings, navigation, spacing, forms, tables and empty states.

Supported account areas include:
- Account overview.
- Profile.
- Saved addresses.
- Order history.
- Order details and tracking where implemented.
- Wishlist.
- Reviews.
- Returns.
- Notifications.

Use a clear account navigation pattern. On smaller screens, account navigation should become compact rather than consuming excessive space.

A proposed overview or navigation item does not authorize inventing new account functionality.

### 7.9 Vendor and Admin Dashboards

The dashboard layout will use:
- A collapsible left sidebar.
- Icons-only collapsed appearance.
- Tooltips when hovering over navigation icons.
- An expand/collapse control.
- A topbar with page context, notifications and account menu.
- A consistent content area.
- Responsive mobile navigation.

The Vendor and Admin sidebars should have different menu items according to their roles.

### 7.10 Sidebar Behavior

The confirmed sidebar behavior is:
- Start expanded.
- Allow the user to collapse it.
- Show icons only when collapsed.
- Display tooltips when hovering over collapsed navigation icons.
- Provide an obvious expand/collapse control.
- Remember the user's sidebar preference where practical.

### 7.11 Topbar, Branding and Notifications

The topbar should provide page context, notifications where supported, account menu, theme switcher and relevant navigation controls.

Use a consistent shared logo treatment across Customer, Vendor and Admin:
- Use the same logo asset and proportions.
- Maintain consistent alignment and spacing.
- Ensure readability in both themes.
- Use an appropriate theme-aware treatment without changing the logo's identity.
- Prevent unwanted position shifts or misalignment with nearby navigation and breadcrumb elements at different viewport sizes.

Notification controls should use a consistent visual style across Customer, Vendor and Admin headers. Keep notification content and behavior role-specific where necessary, but standardize trigger dimensions, icon size, padding, border, background, hover and focus states, and unread indicators.

The Customer storefront remains a shopping-oriented layout. Vendor and Admin remain management dashboards. Shared branding does not mean forcing all roles into the same layout.

---

### 7.12 Customer Page Layout and Footer Behavior

Customer storefront and account pages should use a consistent page-height layout:
- The page wrapper should fill at least the viewport height and use a vertical flex layout.
- The main content area should grow to fill available space on short pages.
- The footer should remain in normal document flow and follow the content on long pages.
- Do not use a fixed footer that overlays page content.
- Include the shared Customer footer on supported pages, including loading and unavailable states where the page shell is rendered.
- Use a centered content container with a maximum width of 1120px and consistent horizontal gutters. The content should not stretch across the full viewport on wide screens.
- API Mode and Demo Mode should use the same shared page-shell component for equivalent customer pages. Pass the mode-specific header and the shared footer into the shell; keep data access, authentication and actions in their respective adapters.

The shared page shell owns the outer page structure, content width, page-height behavior and footer placement. The Customer account layout owns only the account navigation and its adjacent page content. Shared page views own the page-specific presentation.

Use this pattern for short pages such as an empty wishlist, store listings and unavailable store states so the footer does not appear halfway down the viewport.

### 7.13 Customer Breadcrumbs

Product Details breadcrumbs should:
- Use a semantic navigation landmark with the accessible label "Breadcrumb".
- Represent the hierarchy as an ordered list.
- Link Home to the actual marketplace homepage.
- Link the category to the corresponding filtered catalogue.
- Keep the current product as non-interactive text with `aria-current="page"`.
- Use subtle separators, wrap safely on narrow screens and retain visible keyboard focus.

### 7.14 Customer Notifications Dropdown

The Customer notification trigger should open an anchored dropdown aligned with the trigger:
- Do not dim or block the entire page with a backdrop.
- Keep the panel within the viewport and allow its notification list to scroll internally.
- Close on outside click and Escape.
- Keep keyboard focus usable and return focus to the trigger when closed.
- Preserve notification reading, unread count and mark-all-read behavior.
- Use the shared surface, border, radius, shadow, theme and focus tokens.

### 7.15 Customer Account Navigation

The Demo Customer Profile, Addresses, Orders, Reviews and Returns pages should share one account navigation pattern:
- Use the same navigation items and active-page indication.
- Keep page-specific content and workflows unchanged.
- On desktop, place navigation beside the page content.
- On smaller screens, allow navigation to wrap into a compact horizontal layout.
- Use consistent page width, spacing, footer behavior and light/dark theme treatment.

## 8. Icons

Use **Lucide React** for consistent icons.

Examples:

| Purpose | Icon |
|---|---|
| Dashboard | Layout dashboard |
| Products | Package |
| Orders | Shopping bag |
| Customers | Users |
| Analytics | Chart |
| Settings | Settings |
| Notifications | Bell |
| Wishlist | Heart |
| Search | Search |

Icons should have consistent sizes, stroke weights and spacing, with clear visual meaning. Avoid mixing different icon libraries.

---

## 9. Responsive Design

The design system must work on desktop, tablet and mobile.

### 9.1 Device Layouts

| Device | Layout behavior |
|---|---|
| Desktop | Full navigation and dashboard sidebar |
| Tablet | Compact navigation and adaptable content |
| Mobile | Drawer navigation, stacked cards and mobile-friendly tables |

### 9.2 Responsive Requirements

Ensure:
- Forms fit small screens.
- Buttons are easy to tap.
- Product cards adapt to screen width.
- Tables can scroll horizontally or switch to suitable compact layouts.
- Modals fit mobile screens.
- Navigation remains usable.
- Dashboard content does not overflow horizontally.
- Customer filters use a drawer or compact panel on tablet and mobile rather than a permanently visible long sidebar.
- Customer search, account and cart controls remain accessible on small screens.
- Header logos and breadcrumb/navigation elements remain aligned.

Check intermediate viewport widths, not only one desktop and one mobile resolution. Responsive behavior should be tested across Customer, Vendor and Admin experiences.

---

## 10. Demo Mode and API Mode Visual Consistency

Demo Mode and API Mode are two operating modes of the same React application.

They must share the same visual identity, layouts, navigation, components and design system. Visitors should not feel that Demo Mode is a separate application.

### 10.1 Shared Design

Both modes should use:
- The same branding.
- The same typography.
- The same colors.
- The same customer storefront.
- The same dashboard layouts.
- The same reusable components.
- The same responsive behavior.

Differences between the modes should primarily concern data handling, authentication and application behavior, not overall visual design.

### 10.2 Demo Mode Presentation

The Customer storefront, header and footer do not display a site-wide Demo Mode badge, fictional-data banner or general Demo disclaimer. The shopping experience remains visually consistent with API Mode. Demo-specific controls and role-selection flows may identify the selected operating mode where needed for navigation and operation.

Simulation information is contextual to the action it describes. Checkout and order-flow notices clearly identify simulated operations and retain their explanatory purpose.

### 10.3 Demo Controls

In Demo Mode, provide a separate, accessible Demo dropdown in the shared Customer header. It must remain available independently of the Account menu and must not appear in API Mode.

The dropdown should provide:
- **Reset sample data:** Clearly communicate its purpose, ask for confirmation, restore the original sample data and clear temporary demo changes.
- **Switch demo role:** End the current simulated session and return to the demo role-selection screen.

Keep the dropdown compact and usable on desktop, tablet and mobile. Support keyboard navigation, visible focus states and clear action labels.

### 10.4 Demo Navigation

When a visitor opens the public Demo homepage (`/`) without an existing simulated session, initialize a Customer session and show the Customer storefront directly. Keep the explicit `/demo` route as the role-selection screen; the Customer Demo controls must continue to provide **Switch demo role**, which ends the current session and returns to `/demo`. Existing Vendor or Admin sessions should continue to open their corresponding role experience.

Role switching should return visitors to the demo role-selection screen and allow them to choose another supported role. It must end the current simulated session and must not bypass intended demo session restrictions.

---

## 11. Accessibility and Usability

SellPoint should remain usable and understandable for different visitors and device types.

### 11.1 Readability
- Maintain sufficient text contrast.
- Use readable font sizes.
- Avoid overly dense layouts.
- Distinguish headings, body text and supporting information.

### 11.2 Keyboard Navigation
- Important navigation elements should be keyboard accessible.
- Buttons and interactive controls should have visible focus states.
- Modals and dropdowns should support appropriate keyboard interactions.

### 11.3 Forms
- Use clear field labels.
- Display understandable validation messages.
- Identify required fields.
- Make error states visually distinguishable.

### 11.4 Interactive Elements
- Use clear hover and focus states.
- Avoid relying only on color to communicate information.
- Use meaningful labels for icon-only controls.
- Provide tooltips for collapsed sidebar icons.

Consider these requirements when implementing shared components rather than adding them independently to every page.

---

## 12. Proposed Implementation Structure

The following is a proposed organization for shared UI components:

```text
src/
├── components/
│   ├── common/
│   │   ├── Button
│   │   ├── Input
│   │   ├── Modal
│   │   ├── StatusBadge
│   │   ├── DataTable
│   │   └── EmptyState
│   ├── layout/
│   │   ├── CustomerLayout
│   │   ├── DashboardLayout
│   │   ├── Sidebar
│   │   └── Topbar
│   └── ...
├── pages/
├── styles/
│   ├── tokens.css
│   ├── themes.css
│   └── global.css
└── ...
```

This structure is illustrative rather than a required directory layout. The implemented frontend may use a different organization where it provides clearer feature boundaries. Existing reusable components and application behavior remain the basis for incremental UI development; broad restructuring is not implied by this proposal.

---

## 13. Design Roadmap

The roadmap prioritizes the Customer experience, followed by Vendor and Admin consistency and cross-application quality.

### Phase 1 — Customer Foundation and Responsive Corrections
- Correct existing Customer responsive issues.
- Fix shared logo theme and alignment problems.
- Standardize notification trigger styling.
- Refine the Customer header and navigation.
- Establish consistent Customer page layout patterns.

### Phase 2 — Marketplace Homepage
- Build or refine the dedicated marketplace homepage.
- Add category discovery.
- Add featured products.
- Add supported promotions.
- Add featured stores.
- Add new arrivals.
- Add footer and supporting navigation.

### Phase 3 — Shopping and Product Discovery
- Refine product catalogue.
- Improve responsive filters and sorting.
- Refine product cards.
- Improve product details.
- Improve store discovery and store pages.

### Phase 4 — Customer Shopping and Account
- Refine wishlist and cart presentation.
- Refine checkout and order confirmation.
- Improve order history and details.
- Improve profile, addresses, reviews, returns and notifications.

### Phase 5 — Vendor and Admin Consistency
- Review Vendor and Admin interfaces against the shared design system.
- Correct inconsistencies without unnecessarily changing working workflows.
- Improve responsive behavior and theme coverage.

### Phase 6 — Final Quality Review
- Test desktop, tablet and mobile layouts.
- Test light and dark themes.
- Check keyboard navigation and accessibility.
- Verify existing functionality after visual changes.
- Confirm Demo Mode remains independent of the backend and API.

Items described as available only where supported represent design guidance, not confirmation that a corresponding feature exists in the current implementation.

---

## 14. Design Principles and Scope

The design system is applied through incremental changes that preserve existing application functionality and business rules. Shared components are preferred where they improve consistency, while unnecessary dependencies and broad codebase reorganizations are avoided. API Mode and Demo Mode retain a consistent visual experience for equivalent features, and responsive behavior is considered across all three roles.

Visual refinements do not, by themselves, authorize changes to backend business rules or production infrastructure. The specification records approved design intent; it does not claim that every requirement has already been implemented or tested.

---

## 15. Confirmed Design Decisions

| Decision | Confirmed choice |
|---|---|
| Primary brand color | Blue |
| Primary color code | `#2563EB` |
| Default theme | Light |
| Theme support | Light and dark |
| Sidebar default | Expanded |
| Collapsed sidebar | Icons only |
| Collapsed sidebar tooltips | Yes |
| Customer homepage | Full marketplace-style homepage |
| Customer navigation | Home, Shop, Categories, Stores |
| Status badges | Semantic colors |
| Typography | Inter |
| Icons | Lucide React |
| Responsive support | Desktop, tablet and mobile |
| Shared experience | Same visual design for Demo Mode and API Mode |
| Implementation priority | Customer-first |

These are established design decisions, not pending choices.
