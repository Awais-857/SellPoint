import React from 'react';
import AdminPage from './AdminPage';
import { DemoDashboardChrome } from '../../../demo/DemoDashboardChrome';

export default function DemoAdminPage({ active, ...props }) {
  return <AdminPage className="demo-admin-page" header={<DemoDashboardChrome role="admin" active={active} />} {...props} />;
}
