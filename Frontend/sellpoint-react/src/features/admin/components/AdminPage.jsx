import React from 'react';
import { PageHeading } from '../../../components/common/ui';
import './AdminPage.css';

export default function AdminPage({ header, eyebrow, title, description, children, className = '' }) {
  return (
    <main className={`sp-admin-page ${className}`.trim()}>
      {header}
      <section className="sp-admin-content">
        <PageHeading eyebrow={eyebrow} title={title} description={description} />
        {children}
      </section>
    </main>
  );
}
