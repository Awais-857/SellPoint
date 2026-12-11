import React from 'react';
import DemoCustomerAccountNav from '../demo/DemoCustomerAccountNav';

/**
 * Shared account-page layout used by API and Demo customer experiences.
 * Data loading and actions remain in the mode-specific page components.
 */
export default function CustomerAccountLayout({ active = 'orders', children, className = '' }) {
  return (
    <div className={`sp-customer-account-layout ${className}`.trim()}>
      <DemoCustomerAccountNav active={active} />
      <div className="sp-customer-account-main">{children}</div>
    </div>
  );
}
