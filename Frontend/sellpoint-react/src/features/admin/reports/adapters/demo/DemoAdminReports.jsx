import React, { useMemo, useState } from 'react';
import { useDemo } from '../../../../../demo/DemoProvider';
import { DemoDashboardChrome } from '../../../../../demo/DemoDashboardChrome';
import { getAdminOverview, getAdminReport, getAdminTopProducts, getAdminTopVendors } from '../../../../../demo/demoAdminService';
import AdminReportsView from '../../views/AdminReportsView';

export default function DemoAdminReports() {
  const { demoState } = useDemo();
  const dateBounds = useMemo(() => {
    const dates = (demoState.orders || []).map(order => String(order.orderDate || '').slice(0, 10))
      .filter(value => /^\\d{4}-\\d{2}-\\d{2}$/.test(value)).sort();
    return { from: dates[0] || '2026-01-01', to: dates[dates.length - 1] || '2026-12-31' };
  }, [demoState.orders]);
  const [filters, setFilters] = useState(() => ({ grouping: 'monthly', fromDate: dateBounds.from, toDate: dateBounds.to }));
  const reportData = useMemo(() => getAdminReport(demoState, filters.fromDate, filters.toDate, filters.grouping), [demoState, filters]);
  const topProducts = useMemo(() => getAdminTopProducts(demoState, filters.fromDate, filters.toDate), [demoState, filters.fromDate, filters.toDate]);
  const topVendors = useMemo(() => getAdminTopVendors(demoState, filters.fromDate, filters.toDate), [demoState, filters.fromDate, filters.toDate]);
  const overview = useMemo(() => getAdminOverview(demoState), [demoState]);
  const stats = [
    { label: 'Total sales', value: `$${Number(overview.totalRevenue || 0).toFixed(2)}`, detail: 'All-time demo sales' },
    { label: 'Total orders', value: Number(overview.totalOrders || 0).toLocaleString(), detail: 'All demo orders' },
    { label: 'Active vendors', value: demoState.vendors.filter(vendor => vendor.status === 'Approved' && vendor.isActive).length.toLocaleString(), detail: 'Approved and active' },
    { label: 'Active products', value: Number(overview.activeProducts || 0).toLocaleString(), detail: 'Visible catalogue products' }
  ];
  return <div className="demo-admin-page">
    <DemoDashboardChrome role="admin" active="reports" />
    <section className="sp-admin-content">
      <AdminReportsView filters={filters} onFiltersChange={setFilters} stats={stats} reportData={reportData} topProducts={topProducts} topVendors={topVendors} loading={false} />
    </section>
  </div>;
}
