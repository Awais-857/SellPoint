import React from 'react';
import AdminPage from './AdminPage';
import { DemoDashboardChrome } from '../../../demo/DemoDashboardChrome';

export default function DemoAdminPage({ active, ...props }) {
  return <AdminPage header={<DemoDashboardChrome role="admin" active={active} />} {...props} />;
}
