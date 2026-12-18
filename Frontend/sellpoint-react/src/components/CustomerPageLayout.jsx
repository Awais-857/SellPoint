import React from 'react';
import styles from './CustomerPageLayout.module.css';

/**
 * Shared outer shell for Customer pages in API and Demo modes.
 * Mode-specific headers are supplied as slots; data and actions stay in page adapters.
 */
export default function CustomerPageLayout({ header, footer, children }) {
  return (
    <div className={styles.page}>
      {header}
      <main className={styles.main}>
        <div className={styles.content}>{children}</div>
      </main>
      {footer}
    </div>
  );
}
