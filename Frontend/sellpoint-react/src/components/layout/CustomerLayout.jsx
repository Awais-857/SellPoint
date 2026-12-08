import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useDemo } from '../demo/DemoProvider';
import { useTheme } from '../theme/ThemeProvider';
import { Sidebar as SidebarComponent } from './Sidebar';
import { Topbar } from './Topbar';
import { Inter as InterFont } from '@fontsource/inter';

/*
  CustomerLayout — Layout for the customer-facing storefront.
  - Header with SellPoint logo, search, account, wishlist, cart
  - Promotional banner section
  - Product categories grid
  - Featured / popular products grid
  - Coupons section
  - Featured vendors grid
  - Recently added products
  - Footer with useful links
  - Responsive: desktop / tablet / mobile (drawer nav, stacked cards)
  - Shared visual design with API Mode (DESIGN_SYSTEM.md §10.1)
*/
export function CustomerLayout({ children, showSidebar = false }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { session } = useDemo();
  const { theme } = useTheme();

  // Topbar for customer storefront
  const topbar = (
    <Topbar
      title="SellPoint"
      subtitle="Multi-Vendor Marketplace"
      showNotifications={!!session}
      showThemeSwitcher={true}
      onThemeToggle={() => {/* theme toggle for customer mode */}}
      onLogout={() => {/* logout handling */}}
      notificationCount={session?.demoState?.notifications?.length || 0}
    />
  );

  // Sidebar for customer (minimal - mainly account/cart links on desktop)
  const sidebar = showSidebar && (
    <SidebarComponent
      role="customer"
      collapsed={false}
      onToggle={() => {}}
      onItemClick={() => {}}
    />
  );

  // Footer links
  const footerLinks = [
    { label: 'Home', path: '/' },
    { label: 'Products', path: '/products' },
    { label: 'Stores', path: '/stores' },
    { label: 'About', path: '/about' },
    { label: 'Help', path: '/help' },
  ];

  return (
    <div className="sp-customer-layout">
      {topbar}

      <main
        className="sp-customer-content"
        style={{
          // On desktop: pad from sidebar if shown, otherwise full width
          // On mobile: full width, no sidebar padding
          marginLeft: showSidebar ? '16rem' : '0',
          paddingLeft: showSidebar ? '16rem' : '0',
          width: showSidebar ? 'calc(100% - 16rem)' : '100%',
          minHeight: 'calc(100vh - 72px)',
        }}
      >
        {children}
        {showSidebar && (
          <footer className="sp-customer-footer">
            <div className="sp-footer-grid">
              {footerLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.path}
                  className="sp-footer-link"
                >
                  {link.label}
                </a>
              ))}
              <div className="sp-footer-legal">
                <span>© {new Date().getFullYear()} SellPoint. All rights reserved.</span>
              </div>
            </div>
          </footer>
        )}
      </main>
    </div>
  );
}