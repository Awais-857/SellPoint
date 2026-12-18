import React from 'react';
import CustomerAccountNav from './CustomerAccountNav';
import styles from './CustomerAccountLayout.module.css';

/**
 * Shared account-page layout used by API and Demo customer experiences.
 * Data loading and actions remain in the mode-specific page components.
 */
export default function CustomerAccountLayout({ active = 'orders', children, className = '', navItems }) {
  return (
    <div className={`${styles.layout} ${className}`.trim()}>
      <CustomerAccountNav active={active} items={navItems} />
      <div className={styles.main}>{children}</div>
    </div>
  );
}
