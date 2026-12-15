import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../../../../services/api';
import DashboardShell from '../../../../../components/DashboardShell';
import AdminReportsView from '../../views/AdminReportsView';

const navigationItems = [
  { key: 'dashboard', label: 'Overview', path: '/admin-dashboard', icon: 'layout' },
  { key: 'vendors', label: 'Vendors', path: '/admin/vendors', icon: 'users' },
  { key: 'categories', label: 'Categories', path: '/admin/categories', icon: 'grid' },
  { key: 'orders', label: 'Orders', path: '/admin/orders', icon: 'orders' },
  { key: 'disputes', label: 'Disputes', path: '/admin/disputes', icon: 'scale' },
  { key: 'reviews', label: 'Reviews', path: '/admin/reviews', icon: 'star' },
  { key: 'reports', label: 'Reports', path: '/admin/reports', icon: 'chart' }
];

const localDate = date => [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
const initialFilters = () => {
  const to = new Date();
  const from = new Date();
  from.setDate(from.getDate() - 30);
  return { grouping: 'daily', fromDate: localDate(from), toDate: localDate(to) };
};

export default function ApiAdminReports() {
  const navigate = useNavigate();
  const [filters, setFilters] = useState(initialFilters);
  const [reportData, setReportData] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [topVendors, setTopVendors] = useState([]);
  const [dashboardStats, setDashboardStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reload, setReload] = useState(0);

  const retry = useCallback(() => setReload(value => value + 1), []);

  useEffect(() => {
    if (filters.fromDate && filters.toDate && filters.fromDate > filters.toDate) {
      setError('');
      setReportData([]); setTopProducts([]); setTopVendors([]); setLoading(false);
      return undefined;
    }
    let active = true;
    const load = async () => {
      setLoading(true);
      setError('');
      const params = { fromDate: filters.fromDate, toDate: filters.toDate };
      try {
        const [sales, vendors, products, stats] = await Promise.all([
          api.get('/admin/reports/sales', { params: { ...params, type: filters.grouping } }),
          api.get('/admin/reports/top-vendors', { params: { ...params, topN: 5 } }),
          api.get('/admin/reports/top-products', { params: { ...params, topN: 5 } }),
          api.get('/admin/dashboard/stats')
        ]);
        if (!active) return;
        setReportData(Array.isArray(sales.data) ? sales.data : []);
        setTopVendors((Array.isArray(vendors.data) ? vendors.data : []).map(item => ({
          vendorId: item.vendorId, businessName: item.businessName, orders: item.totalOrders, revenue: item.totalRevenue
        })));
        setTopProducts((Array.isArray(products.data) ? products.data : []).map(item => ({
          productId: item.productId, productName: item.productName, unitsSold: item.totalQuantitySold, revenue: item.totalRevenue
        })));
        setDashboardStats(stats.data || {});
      } catch (err) {
        if (!active) return;
        setReportData([]); setTopProducts([]); setTopVendors([]);
        setError(err.response?.data?.message || 'We could not load the reports. Please try again.');
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => { active = false; };
  }, [filters, reload]);

  const stats = [
    { label: 'Customers', value: Number(dashboardStats.totalCustomers || 0).toLocaleString(), detail: 'Active customer accounts' },
    { label: 'Vendors', value: Number(dashboardStats.totalVendors || 0).toLocaleString(), detail: 'Active vendor accounts' },
    { label: 'Products', value: Number(dashboardStats.totalProducts || 0).toLocaleString(), detail: 'Marketplace catalogue' },
    { label: "Today's revenue", value: new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(dashboardStats.todayRevenue || 0)), detail: `${Number(dashboardStats.todayOrders || 0)} orders today` }
  ];

  return <div className="demo-admin-page">
    <DashboardShell role="admin" active="reports" displayName={localStorage.getItem('username') || 'Admin'} accountEmail={localStorage.getItem('userEmail') || ''} navigationItems={navigationItems} onSignOut={() => { localStorage.clear(); navigate('/login', { replace: true }); }} />
    <section className="sp-admin-content">
      <AdminReportsView filters={filters} onFiltersChange={setFilters} stats={stats} reportData={reportData} topProducts={topProducts} topVendors={topVendors} loading={loading} error={error} onRetry={retry} />
    </section>
  </div>;
}
