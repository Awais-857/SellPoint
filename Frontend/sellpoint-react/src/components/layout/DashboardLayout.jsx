import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useDemo } from '../demo/DemoProvider';
import { useTheme } from '../theme/ThemeProvider';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { Inter as InterFont } from '@fontsource/inter';

/*
  DashboardLayout — Combined Sidebar + Topbar layout for Vendor and Admin dashboards.
  - Shares the same visual design between API Mode and Demo Mode (per DESIGN_SYSTEM.md §10.1)
  - Sidebar: collapsible, starts expanded, icons-only when collapsed with tooltips, persists state
  - Topbar: page context, notifications, account menu, theme switcher
  - Content area adapts: padding-left changes based on sidebar collapsed state
  - Responsive: mobile drawer via CSS media queries
*/
export function DashboardLayout({ role = 'vendor', children, title, showSidebar = true }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { session, endSession } = useDemo();
  const { theme, toggleTheme } = useTheme();
  const [collapsed, setCollapsed] = useState(
    // Persist across sessions
    localStorage.getItem('sellpoint_sidebar_collapsed') === 'true'
  );

  // Remember preference
  useEffect(() => {
    try {
      localStorage.setItem('sellpoint_sidebar_collapsed', collapsed ? 'true' : 'false');
    } catch {}
  }, [collapsed]);

  // Determine nav items (same as Sidebar)
  const navItems = {
    vendor: [
      { key: 'dashboard', label: 'Overview', path: '/vendor-dashboard', exact: location.pathname === '/vendor-dashboard' },
      { key: 'products', label: 'Products', path: '/vendor/products', exact: location.pathname === '/vendor/products' },
      { key: 'store', label: 'Store profile', path: '/vendor/store-profile', exact: location.pathname === '/vendor/store-profile' },
      { key: 'orders', label: 'Orders', path: '/vendor/orders', exact: location.pathname === '/vendor/orders' },
      { key: 'reviews', label: 'Reviews', path: '/vendor/reviews', exact: location.pathname === '/vendor/reviews' },
      { key: 'returns', label: 'Returns', path: '/vendor/returns', exact: location.pathname === '/vendor/returns' },
      { key: 'revenue', label: 'Revenue', path: '/vendor/revenue', exact: location.pathname === '/vendor/revenue' },
    ],
    admin: [
      { key: 'dashboard', label: 'Overview', path: '/admin-dashboard', exact: location.pathname === '/admin-dashboard' },
      { key: 'vendors', label: 'Vendors', path: '/admin/vendors', exact: location.pathname === '/admin/vendors' },
      { key: 'products', label: 'Products', path: '/admin/products', exact: location.pathname === '/admin/products' },
      { key: 'categories', label: 'Categories', path: '/admin/categories', exact: location.pathname === '/admin/categories' },
      { key: 'orders', label: 'Orders', path: '/admin/orders', exact: location.pathname === '/admin/orders' },
      { key: 'payments', label: 'Payments', path: '/admin/payments', exact: location.pathname === '/admin/payments' },
      { key: 'coupons', label: 'Coupons', path: '/admin/coupons', exact: location.pathname === '/admin/coupons' },
      { key: 'disputes', label: 'Disputes', path: '/admin/disputes', exact: location.pathname === '/admin/disputes' },
      { key: 'reviews', label: 'Reviews', path: '/admin/reviews', exact: location.pathname === '/admin/reviews' },
      { key: 'returns', label: 'Returns', path: '/admin/returns', exact: location.pathname === '/admin/returns' },
      { key: 'reports', label: 'Reports', path: '/admin/reports', exact: location.pathname === '/admin/reports' },
    ],
  };

  const items = navItems[role] || navItems.vendor;

  // Compute sidebar width based on collapsed state
  const sidebarWidth = collapsed ? '4.5rem' : '16rem';
  const contentPadding = collapsed ? '4.5rem' : '16rem';

  return (
    <div
      className="sp-dashboard-layout"
      style={{
        // Prevent sidebar from overlaying content on initial mount
        '--sp-sidebar-expanded-width': '16rem',
        '--sp-sidebar-collapsed-width': '4.5rem',
      }}
    >
      {showSidebar && (
        <Sidebar
          role={role}
          collapsed={collapsed}
          onToggle={() => setCollapsed((c) => !c)}
          onItemClick={onItemClick}
        />
      )}

      <Topbar
        title={title}
        subtitle={role === 'admin' ? 'Marketplace Administration' : 'SellPoint Vendor'}
        showNotifications={!!session}
        showThemeSwitcher={true}
        onLogout={() => endSession()}
        onThemeToggle={toggleTheme}
        notificationCount={session?.demoState?.notifications?.length || 0}
      />

      <main
        className="sp-dashboard-content"
        style={{
          // Use CSS custom properties from tokens
          marginLeft: `var(--sp-${collapsed ? 'sidebar-collapsed-width' : 'sidebar-expanded-width'})`,
          paddingLeft: `var(--sp-${collapsed ? 'sidebar-collapsed-width' : 'sidebar-expanded-width'})`,
          minHeight: 'calc(100vh - 72px)',
          width: 'calc(100% - var(--sp-${collapsed ? 'sidebar-collapsed-width' : 'sidebar-expanded-width'}))',
        }}
      >
        {children}
      </main>
    </div>
  );
}

// Helper to determine if nav item is active
function useNavActive(path) {
  const location = useLocation();
  return location.pathname === path;
}

// Helper for go navigation
function go(path) {
  // In real usage, useNavigate from react-router-dom
  // This is a placeholder for the prototype
}