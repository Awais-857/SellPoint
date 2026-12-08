import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useDemo } from '../demo/DemoProvider';
import { Info } from 'lucide-react';

/*
  DemoModeBanner — Unobtrusive banner shown when app runs in Demo Mode.
  - Appears at the top of the page (non-blocking)
  - Clearly communicates fictional data, temporary changes, simulated checkout
  - Provides "Reset Demo" action with confirmation
  - Responsive: full width on mobile, padded on desktop
  - Uses design tokens from tokens.css/themes.css
  - Accessible: proper ARIA labels, focus-visible state
*/
export function DemoModeBanner() {
  const { session, demoState, resetWorkspace } = useDemo();
  const navigate = useNavigate();

  // Show banner only when in demo mode (IS_DEMO_MODE from appConfig)
  // This component is typically used conditionally in App.jsx or layout wrappers

  if (!session) return null;

  return (
    <div
      className="sp-demo-mode-banner"
      aria-label="Demo mode active"
      role="status"
    >
      <div
        className="sp-demo-mode-banner-inner"
        style={{
          // Use design tokens
          background: 'var(--sp-color-primary-soft, #dbeafe)',
          border: '1px solid var(--sp-color-primary, #2563eb)',
          borderRadius: 'var(--sp-radius-md, 0.625rem)',
          padding: 'var(--sp-space-3, 1rem) var(--sp-space-4, 1rem)',
          marginBottom: 'var(--sp-space-4, 1rem)',
          color: 'var(--sp-color-primary, #2563eb)',
          fontSize: 'var(--sp-text-sm, 0.875rem)',
          lineHeight: 1.5,
        }}
      >
        <Info className="sp-demo-mode-icon" width={16} height={16} />
        <strong>SellPoint — Demo Mode</strong>
        <span className="sp-demo-mode-text">
          This is a demonstration environment. Demo data is fictional and changes are
          temporary. Orders and checkout are simulated. No real payments or shipping
          transactions occur.{' '}
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              if (
                window.confirm(
                  'This will reset all demo data to the original sample data. ' +
                    'This action cannot be undone. Continue?'
                )
              ) {
                resetWorkspace();
                window.location.reload();
              }
            }}
          >
            Reset Demo
          </a>
        </span>
      </div>
    </div>
  );
}