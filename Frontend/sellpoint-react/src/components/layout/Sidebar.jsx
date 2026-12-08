import React, { useState, useEffect } from 'react';
import { useDemo } from '../demo/DemoProvider';
import { useTheme } from '../theme/ThemeProvider';
import { Inter as InterFont } from '@fontsource/inter';
import { Menu, X, Settings, LogOut, Moon, Sun, ChevronRight } from 'lucide-react';

/*
  Sidebar — Reusable collapsible sidebar for Vendor/Admin dashboards.
  - Starts expanded (per DESIGN_SYSTEM.md §7.4)
  - Collapses to icons-only with hover tooltips
  - Persists preference via localStorage
  - Adapts on mobile (becomes drawer)
  - Consistent tokens from tokens.css/themes.css
  - Used by DashboardLayout; also the core of DemoDashboardChrome behavior.
*/
export function Sidebar({ role = 'vendor', defaultCollapsed = false, onToggle, onItemClick }) {
  const [collapsed, setCollapsed] = useState(defaultCollapsed);
  const { session, endSession } = useDemo();
  const { theme, toggleTheme } = useTheme();

  // Persist sidebar preference
  useEffect(() => {
    try {
      window.localStorage.setItem('sellpoint_sidebar_collapsed', collapsed ? 'true' : 'false');
    } catch {}
  }, [collapsed]);

  // Read saved preference on mount
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem('sellpoint_sidebar_collapsed');
      if (saved !== null) setCollapsed(saved === 'true');
    } catch {}
  }, []);

  // Nav items per role (matches DemoDashboardChrome navigation)
  const navItems = {
    vendor: [
      { key: 'dashboard', label: 'Overview', icon: 'layout', path: '/vendor-dashboard' },
      { key: 'products', label: 'Products', icon: 'package', path: '/vendor/products' },
      { key: 'store', label: 'Store profile', icon: 'store', path: '/vendor/store-profile' },
      { key: 'orders', label: 'Orders', icon: 'shopping-bag', path: '/vendor/orders' },
      { key: 'reviews', label: 'Reviews', icon: 'star', path: '/vendor/reviews' },
      { key: 'returns', label: 'Returns', icon: 'rotate-ccw', path: '/vendor/returns' },
      { key: 'revenue', label: 'Revenue', icon: 'chart', path: '/vendor/revenue' },
    ],
    admin: [
      { key: 'dashboard', label: 'Overview', icon: 'layout', path: '/admin-dashboard' },
      { key: 'vendors', label: 'Vendors', icon: 'users', path: '/admin/vendors' },
      { key: 'products', label: 'Products', icon: 'package', path: '/admin/products' },
      { key: 'categories', label: 'Categories', icon: 'grid', path: '/admin/categories' },
      { key: 'orders', label: 'Orders', icon: 'shopping-bag', path: '/admin/orders' },
      { key: 'payments', label: 'Payments', icon: 'wallet', path: '/admin/payments' },
      { key: 'coupons', label: 'Coupons', icon: 'tag', path: '/admin/coupons' },
      { key: 'disputes', label: 'Disputes', icon: 'scale', path: '/admin/disputes' },
      { key: 'reviews', label: 'Reviews', icon: 'star', path: '/admin/reviews' },
      { key: 'returns', label: 'Returns', icon: 'rotate-ccw', path: '/admin/returns' },
      { key: 'reports', label: 'Reports', icon: 'chart', path: '/admin/reports' },
    ],
  };

  const items = navItems[role] || navItems.vendor;

  return (
    <nav
      aria-label={`${role} navigation`}
      className="sp-sidebar"
    >
      <div className="sp-sidebar-heading">
        {role === 'admin' ? 'Admin workspace' : 'Vendor workspace'}
      </div>
      <ul className="sp-sidebar-nav">
        {items.map((item) => {
          const isActive = item.path === window.location.pathname;
          return (
            <li key={item.key} className="sp-sidebar-nav-item">
              <button
                type="button"
                className={`sp-sidebar-nav-button ${
                  isActive ? 'active' : ''
                } ${collapsed ? 'icon-only' : ''}`}
                onClick={() => onItemClick ? onItemClick(item.path) : null}
                title={collapsed ? item.label : undefined}
                aria-current={isActive ? 'page' : undefined}
              >
                <svg
                  className="sp-sidebar-nav-icon"
                  width={19}
                  height={19}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.8}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2l7 7 7-7M5 19v-6a1 1 0 00-1-1h-3m-6 3h6m6-6v6a1 1 0 01-1 1h-3" />
                </svg>
                <span className="sp-sidebar-nav-text">{item.label}</span>
              </button>
            </li>
          );
        })}
      </ul>
      <div className="sp-sidebar-footer">
        <button
          type="button"
          onClick={() => go('/demo/workspace')}
          title={collapsed ? 'Demo workspace' : undefined}
        >
          <span>Demo workspace</span>
        </button>
        <button type="button" onClick={endSession} title={collapsed ? 'Switch role' : undefined}>
          <span>Switch role</span>
        </button>
      </div>
    </nav>
  );
}

// Helper for SSR-safe icon rendering inside Sidebar
function InterText({ children, className }) {
  return <span className={className}>{children}</span>;
}