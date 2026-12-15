import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTheme } from '../theme/ThemeProvider';
import {
  ChartLine, ChevronRight, ClipboardList, Grid2X2, LayoutDashboard,
  LogOut, Menu, Moon, Package, RotateCcw, Scale, Star, Store, Sun, Tag,
  UserRound, Users, Wallet, X
} from 'lucide-react';
import SellPointBrand from './SellPointBrand';
import './DashboardShell.css';

const navigation = {
  vendor: [
    { key: 'dashboard', label: 'Overview', path: '/vendor-dashboard', icon: 'layout' },
    { key: 'products', label: 'Products', path: '/vendor/products', icon: 'package' },
    { key: 'store', label: 'Store profile', path: '/vendor/store-profile', icon: 'store' },
    { key: 'orders', label: 'Orders', path: '/vendor/orders', icon: 'orders' },
    { key: 'reviews', label: 'Reviews', path: '/vendor/reviews', icon: 'star' },
    { key: 'returns', label: 'Returns', path: '/vendor/returns', icon: 'return' },
    { key: 'revenue', label: 'Revenue', path: '/vendor/revenue', icon: 'chart' }
  ],
  admin: [
    { key: 'dashboard', label: 'Overview', path: '/admin-dashboard', icon: 'layout' },
    { key: 'vendors', label: 'Vendors', path: '/admin/vendors', icon: 'users' },
    { key: 'categories', label: 'Categories', path: '/admin/categories', icon: 'grid' },
    { key: 'orders', label: 'Orders', path: '/admin/orders', icon: 'orders' },
    { key: 'disputes', label: 'Disputes', path: '/admin/disputes', icon: 'scale' },
    { key: 'reviews', label: 'Reviews', path: '/admin/reviews', icon: 'star' },
    { key: 'reports', label: 'Reports', path: '/admin/reports', icon: 'chart' }
  ]
};

const demoAdminNavigation = [
  { key: 'dashboard', label: 'Overview', path: '/admin-dashboard', icon: 'layout' },
  { key: 'vendors', label: 'Vendors', path: '/admin/vendors', icon: 'users' },
  { key: 'products', label: 'Products', path: '/admin/products', icon: 'package' },
  { key: 'categories', label: 'Categories', path: '/admin/categories', icon: 'grid' },
  { key: 'orders', label: 'Orders', path: '/admin/orders', icon: 'orders' },
  { key: 'payments', label: 'Payments', path: '/admin/payments', icon: 'wallet' },
  { key: 'coupons', label: 'Coupons', path: '/admin/coupons', icon: 'tag' },
  { key: 'disputes', label: 'Disputes', path: '/admin/disputes', icon: 'scale' },
  { key: 'reviews', label: 'Reviews', path: '/admin/reviews', icon: 'star' },
  { key: 'returns', label: 'Returns', path: '/admin/returns', icon: 'return' },
  { key: 'reports', label: 'Reports', path: '/admin/reports', icon: 'chart' }
];

const iconComponents = {
  layout: LayoutDashboard, package: Package, store: Store, orders: ClipboardList,
  star: Star, return: RotateCcw, chart: ChartLine, users: Users, grid: Grid2X2,
  wallet: Wallet, tag: Tag, scale: Scale, menu: Menu, close: X, sun: Sun,
  moon: Moon, chevron: ChevronRight
};

function Icon({ name, size = 19 }) {
  const IconComponent = iconComponents[name] || LayoutDashboard;
  return <IconComponent aria-hidden="true" size={size} strokeWidth={1.8} />;
}

function getInitials(name) {
  return String(name || '').trim().split(/\s+/).filter(Boolean).slice(0, 2).map(part => part[0]).join('').toUpperCase();
}

export default function DashboardShell({
  role,
  active,
  displayName,
  accountEmail = '',
  isDemo = false,
  navigationItems,
  tools = null,
  accountTools = null,
  onSignOut
}) {
  const [collapsed, setCollapsed] = useState(() => {
    try { return window.localStorage.getItem('sellpoint-demo-sidebar-collapsed') === 'true'; }
    catch { return false; }
  });
  useEffect(() => {
    try { window.localStorage.setItem('sellpoint-demo-sidebar-collapsed', String(collapsed)); }
    catch { /* Storage may be unavailable in restricted browser contexts. */ }
  }, [collapsed]);

  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const accountRef = useRef(null);
  const accountTriggerRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();
  const items = navigationItems || (role === 'admin' && isDemo ? demoAdminNavigation : navigation[role]) || [];
  const roleLabel = role === 'admin' ? 'Admin' : 'Vendor';
  const homePath = role === 'admin' ? '/admin-dashboard' : '/vendor-dashboard';
  const initials = getInitials(displayName);
  const go = path => {
    navigate(path);
    setMobileOpen(false);
    setAccountOpen(false);
  };

  useEffect(() => {
    if (!accountOpen) return undefined;
    const closeOnOutsideClick = event => {
      if (accountRef.current && !accountRef.current.contains(event.target)) setAccountOpen(false);
    };
    const closeOnEscape = event => {
      if (event.key === 'Escape') {
        setAccountOpen(false);
        accountTriggerRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', closeOnOutsideClick);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsideClick);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [accountOpen]);

  return (
    <div className={`demo-dashboard-chrome ${collapsed ? 'is-collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}`} data-collapsed={collapsed ? 'true' : 'false'}>
      <header className="demo-dashboard-topbar">
        <button type="button" className="demo-dashboard-menu" aria-label={mobileOpen ? 'Close navigation' : 'Open navigation'} aria-expanded={mobileOpen} onClick={() => setMobileOpen(value => !value)}>
          <Icon name={mobileOpen ? 'close' : 'menu'} />
        </button>
        <button type="button" className="demo-dashboard-logo" onClick={() => go(homePath)} aria-label={`SellPoint ${roleLabel} dashboard home`}>
          <SellPointBrand />
          <span className="demo-dashboard-role-badge">{roleLabel}</span>
          {isDemo && <span className="demo-dashboard-mode-badge">Demo</span>}
        </button>
        <div className="demo-dashboard-topbar-spacer" />
        <span className="demo-dashboard-greeting">Hello, {displayName || (role === 'admin' ? 'Marketplace admin' : 'Vendor workspace')}</span>
        {tools}
        <button type="button" className="demo-dashboard-icon-button" onClick={toggleTheme} aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`} title={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}>
          <Icon name={theme === 'light' ? 'moon' : 'sun'} />
        </button>
        <div className="demo-dashboard-account-wrap" ref={accountRef}>
          <button
            ref={accountTriggerRef}
            type="button"
            className="demo-dashboard-account"
            aria-label={displayName ? `Account menu for ${displayName}` : 'Open account menu'}
            aria-expanded={accountOpen}
            aria-haspopup="true"
            onClick={() => setAccountOpen(value => !value)}
          >
            <span className="demo-dashboard-avatar">{initials || <UserRound size={17} aria-hidden="true" />}</span>
            <span className="demo-dashboard-account-name">{displayName || 'Account'}</span>
            <Icon name="chevron" size={15} />
          </button>
          {accountOpen && (
            <div className="demo-dashboard-account-menu" id="demo-dashboard-account-menu" aria-label={`${roleLabel} account menu`}>
              <div className="demo-dashboard-account-summary">
                <span className="demo-dashboard-avatar">{initials || <UserRound size={17} aria-hidden="true" />}</span>
                <span>
                  <strong>{displayName || roleLabel}</strong>
                  <small>{accountEmail || `${roleLabel} account`}</small>
                </span>
              </div>
              <button type="button" onClick={() => go(homePath)}>Dashboard</button>
              {onSignOut && <button type="button" className="demo-dashboard-signout" onClick={() => { setAccountOpen(false); onSignOut(); }}><LogOut size={16} aria-hidden="true" />Sign out</button>}
            </div>
          )}
        </div>
        {accountTools}
      </header>
      <aside className="demo-dashboard-sidebar" aria-label={`${roleLabel} navigation`}>
        <div className="demo-dashboard-sidebar-heading">{roleLabel} workspace</div>
        <nav>
          {items.map(item => {
            const isActive = active === item.key || location.pathname === item.path;
            return <button type="button" key={item.key} className={isActive ? 'active' : ''} onClick={() => go(item.path)} title={collapsed ? item.label : undefined} aria-current={isActive ? 'page' : undefined}>
              <Icon name={item.icon} />
              <span>{item.label}</span>
            </button>;
          })}
        </nav>
      </aside>
      {mobileOpen && <button type="button" className="demo-dashboard-overlay" aria-label="Close navigation" onClick={() => setMobileOpen(false)} />}
      <button type="button" className="demo-dashboard-collapse" onClick={() => setCollapsed(value => !value)} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}>
        <Icon name="chevron" size={15} />
      </button>
    </div>
  );
}
