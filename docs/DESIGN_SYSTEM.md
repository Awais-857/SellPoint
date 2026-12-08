# SellPoint — Design Specification

**Document type:** Design System and User Experience Specification  
**Project:** SellPoint — Multi-Vendor Marketplace  
**Status:** Approved Design System (v1.0)

---

## 1. Overall Design Direction

SellPoint will use a modern, clean marketplace design with a SaaS-style dashboard experience.

The customer-facing area should feel like a professional online shopping platform, while vendor and admin areas should feel like structured management workspaces.

All three experiences must share the same visual language, branding and design system, while their layouts should be optimized for their different purposes.

### 1.1 Customer Storefront

The customer storefront should emphasize:
- Product discovery.
- Attractive product cards.
- Promotional sections.
- Easy navigation.
- Search and shopping functionality.
- Clear product and store information.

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

It provides a professional and trustworthy appearance and works well for both shopping and dashboard interfaces.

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

Use colors consistently throughout the application.

Avoid introducing unrelated accent colors without a clear design purpose.

---

## 3. Light and Dark Themes

SellPoint will support both light and dark themes through shared design tokens.

### 3.1 Confirmed Theme Decisions

| Setting | Decision |
|---|---|
| Default theme | Light |
| Additional theme | Dark |
| Theme preference | Persist across visits |
| Theme switcher | User menu or topbar |

The light theme is the default for new visitors.

Users should be able to switch between light and dark themes.

### 3.2 Theme Consistency

Both themes must use consistent:
- Text hierarchy.
- Primary colors.
- Card styling.
- Borders.
- Backgrounds.
- Buttons.
- Status badges.
- Form controls.

Do not implement dark mode as a simple color inversion. Define appropriate colors for both themes through shared design tokens.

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

Maintain a consistent typography hierarchy across customer, vendor and admin pages.

### 4.2 Spacing

Use a consistent spacing scale based on 4px:

`4, 8, 12, 16, 20, 24, 32, 40, 48`

This should prevent inconsistent spacing between components and pages.

Use the same spacing conventions for:
- Cards.
- Forms.
- Tables.
- Dashboard sections.
- Navigation.
- Page containers.
- Modals.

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

Shared components should have consistent:
- Typography.
- Colors.
- Spacing.
- Borders.
- Shadows.
- Hover states.
- Focus states.
- Responsive behavior.

Use shared components wherever practical.

**Important:** Existing functionality and business logic must remain unchanged while improving the presentation.

Do not redesign or replace functional components in a way that breaks their existing behavior.

---

## 6. Semantic Status Badges

Use consistent semantic colors throughout the application.

These colors are visual conventions. They must not change the underlying backend status values or business workflows.

### 6.1 Success — Green

Examples:
- Approved.
- Delivered.
- Paid.
- Active.

### 6.2 Pending — Amber

Examples:
- Pending.
- Under Review.
- Processing.

### 6.3 Error or Rejection — Red

Examples:
- Rejected.
- Failed.
- Cancelled.

### 6.4 Informational — Blue

Examples:
- Shipped.
- Published.
- Refunded.

### 6.5 Neutral — Grey

Examples:
- Draft.
- Inactive.
- Archived.

### 6.6 Implementation Guidelines

Map actual SellPoint status values to the appropriate visual categories during implementation.

Status badges should:
- Use readable text.
- Maintain sufficient contrast.
- Remain consistent across pages.
- Communicate status without relying exclusively on color.

---

## 7. Navigation and Layouts

### 7.1 Customer Storefront

The customer-facing homepage should look like a proper marketplace.

It should help customers discover products and stores rather than simply displaying a role-selection screen.

The homepage will include:

1. Header with SellPoint logo, search, account, wishlist and cart.
2. Main promotional banner.
3. Product categories.
4. Featured and popular products.
5. Promotional coupon section.
6. Featured vendors or stores.
7. Recently added products.
8. Footer with useful links and information.

### 7.2 Customer Navigation

The customer-facing header should provide convenient access to:
- Homepage.
- Product search.
- Categories.
- Account.
- Wishlist.
- Shopping cart.

Keep the navigation clear and easy to use.

### 7.3 Vendor and Admin Dashboards

The dashboard layout will use:

- A collapsible left sidebar.
- Icons-only collapsed appearance.
- Tooltips when hovering over navigation icons.
- An expand/collapse control.
- A topbar with page context, notifications and account menu.
- A consistent content area.
- Responsive mobile navigation.

The vendor and admin sidebars should have different menu items according to their roles.

### 7.4 Sidebar Behavior

The confirmed sidebar behavior is:

- Start expanded.
- Allow the user to collapse it.
- Show icons only when collapsed.
- Display tooltips when hovering over collapsed navigation icons.
- Provide an obvious expand/collapse control.

Remember the user's sidebar preference where practical.

### 7.5 Topbar

The topbar should provide:
- Current page context.
- Notifications where supported.
- Account menu.
- Theme switcher.
- Relevant navigation controls.

Keep it consistent across vendor and admin dashboards.

---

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

Icons should have:
- Consistent sizes.
- Consistent stroke weights.
- Appropriate spacing.
- Clear visual meaning.

Avoid mixing different icon libraries.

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

Responsive behavior should be tested across the customer, vendor and admin experiences.

---

## 10. Demo Mode and API Mode Visual Consistency

Demo Mode and API Mode are two operating modes of the same React application.

They must share the same visual identity, layouts, navigation, components and design system.

Visitors should not feel that Demo Mode is a separate application.

### 10.1 Shared Design

Both modes should use:
- The same branding.
- The same typography.
- The same colors.
- The same customer storefront.
- The same dashboard layouts.
- The same reusable components.
- The same responsive behavior.

Differences between the modes should primarily concern data handling, authentication and application behavior, not the overall visual design.

### 10.2 Demo Mode Indicator

Provide a clear but unobtrusive Demo Mode indicator.

Visitors should be able to recognize that they are using a demonstration environment.

### 10.3 Fictional Data Notice

Clearly communicate that:
- Demo data is fictional.
- Changes are temporary.
- Orders and checkout are simulated.
- No real payment or shipping transactions occur.

The notice should be visible without disrupting the shopping experience.

### 10.4 Reset Demo

Provide an accessible Reset Demo action.

It should:
- Be easy to find.
- Clearly communicate its purpose.
- Ask for confirmation before resetting.
- Restore the original sample data.
- Clear temporary demo changes.

### 10.5 Demo Navigation

Where appropriate, provide a convenient way to:
- Return to the demo role-selection screen.
- Switch between demo roles.
- Exit the current demo session.

Role switching should not bypass the intended demo session restrictions.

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

These requirements should be considered when implementing shared components rather than added independently to every page.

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

This is a proposed organization, not an instruction to move everything blindly.

Before implementation:
- Inspect the existing project structure.
- Identify existing reusable components.
- Reuse components where sensible.
- Avoid unnecessary refactoring.
- Keep existing functionality and business logic intact.

---

## 13. Design Implementation Order

Implement the design system in the following order.

### 1. Design Tokens and Global Styles

Establish:
- Colors.
- Typography.
- Spacing.
- Themes.
- Shadows.
- Borders.
- Global styles.

### 2. Shared Components

Develop or refine:
- Buttons.
- Inputs.
- Cards.
- Tables.
- Badges.
- Alerts.
- Modals.
- Other reusable components.

### 3. Dashboard Layouts

Implement:
- Icons-only collapsed sidebar.
- Expand/collapse behavior.
- Tooltips.
- Topbar.
- Responsive navigation.
- Light and dark themes.

### 4. Customer Storefront

Implement:
- Marketplace homepage.
- Product discovery.
- Product details.
- Store discovery.

### 5. Customer Account Experience

Improve existing supported functionality such as:
- Profile.
- Addresses.
- Orders.
- Wishlist.
- Returns and notifications where implemented.

### 6. Vendor Dashboard

Improve:
- Overview.
- Products.
- Inventory where supported.
- Orders.
- Returns and reviews where supported.
- Store management.

### 7. Admin Dashboard

Improve:
- Overview.
- Moderation.
- Vendors.
- Orders.
- Payments where supported.
- Coupons where supported.
- Disputes.
- Reports.

### 8. Responsive Testing and Final QA

Test:
- Customer experience.
- Vendor experience.
- Admin experience.
- Both themes.
- Navigation.
- Responsive layouts.
- Existing functionality.
- Demo Mode and API Mode visual consistency.

**Important:** Items marked "where supported" are not automatically new feature requirements. The existing implementation must be inspected before treating them as available functionality.

---

## 14. Design Implementation Rules

Throughout design implementation:

1. Preserve existing application functionality.
2. Do not change backend business rules for visual improvements.
3. Prefer reusable components.
4. Maintain consistent visual styling.
5. Avoid unnecessary dependencies.
6. Avoid reorganizing the entire codebase without a clear reason.
7. Test each stage before moving to the next.
8. Keep Demo Mode and API Mode visually consistent.
9. Ensure responsive behavior.
10. Do not deploy or modify Production without explicit user approval.

The implementation should proceed incrementally on the agreed development branches through the existing GitHub workflow.

---

## 15. Confirmed Design Decisions

The following decisions have been explicitly approved:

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
| Status badges | Semantic colors |
| Typography | Inter |
| Icons | Lucide React |
| Responsive support | Desktop, tablet and mobile |
| Shared experience | Same visual design for Demo Mode and API Mode |

These are established design decisions, not pending choices.