import React from 'react';
import { useTheme } from '../theme/ThemeProvider';
import Inter from '@fontsource/inter';
import { Moon, Sun, Menu, LogOut, User, ChevronRight } from 'lucide-react';

/*
  Topbar — Reusable topbar for dashboards and storefront.
  - Page context
  - Notifications indicator
  - Account menu with theme switcher
  - Consistent design tokens
  - Used by DashboardLayout and CustomerLayout
*/
export function Topbar({
  title,
  subtitle,
  showNotifications = true,
  showThemeSwitcher = true,
  onLogout,
  onThemeToggle,
  notificationCount,
}) {
  const { theme, toggleTheme } = useTheme();

  return (
    <header
      className="sp-topbar"
      aria-label="Page toolbar"
    >
      <div className="sp-topbar-left">
        {title && (
          <h1 className="sp-topbar-title">
            <Inter
              size={22}
              weight={800}
              letterSpacing={-0.7}
            >
              {title}
            </Inter>
          </h1>
        )}
        {subtitle && (
          <p className="sp-topbar-subtitle">
            <Inter size={11} weight={800} letterSpacing={1.6}>
              {subtitle}
            </Inter>
          </p>
        )}
      </div>

      <div className="sp-topbar-right">
        {showNotifications && (
          <span className="sp-topbar-notification">
            <svg
              width={12}
              height={12}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="10" />
              <path d="M12 6v6l4 2" />
            </svg>
            {notificationCount > 0 && (
              <span className="sp-topbar-notification-count">
                {notificationCount > 99 ? '99+' : notificationCount}
              </span>
            )}
          </span>
        )}

        {showThemeSwitcher && (
          <button
            type="button"
            className="sp-topbar-theme-switcher"
            onClick={() => onThemeToggle?.(theme)}
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
            title={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
          >
            <Inter
              size={16}
              weight={600}
            >
              {theme === 'light' ? <Moon /> : <Sun />}
            </Inter>
          </button>
        )}

        {onLogout && (
          <button
            type="button"
            className="sp-topbar-logout"
            onClick={onLogout}
            aria-label="Logout"
            title="Logout"
          >
            <Inter size={16} weight={600}>
              <svg
                width={16}
                height={16}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <path d: "M15 3h6v5h-6v5h-2v-5H9v5H5v-2h6v2h2v-2z" />
              </svg>
            </Inter>
          </button>
        )}
      </div>
    </header>
  );
}