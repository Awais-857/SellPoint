import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import AdminDashboardView from './AdminDashboardView';
import DashboardShell from './DashboardShell';

const formatCount = value => Number(value || 0).toLocaleString();
const formatMoney = value => new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD'
}).format(Number(value || 0));

function AdminDashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get('/admin/dashboard/stats');
      setStats(response.data || {});
    } catch (err) {
      console.error('Failed to load admin dashboard', err);
      setError('We could not load marketplace statistics. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!localStorage.getItem('token')) {
      navigate('/login', { replace: true });
      return;
    }
    if (localStorage.getItem('userType') !== 'Admin') {
      navigate('/dashboard', { replace: true });
      return;
    }
    fetchDashboard();
  }, [navigate, fetchDashboard]);

  const signOut = () => {
    localStorage.clear();
    navigate('/login', { replace: true });
  };

  const actions = [
    { title: 'Vendor management', description: 'Review applications and manage seller accounts.', path: '/admin/vendors', icon: 'users' },
    { title: 'Category management', description: 'Organise the marketplace product catalogue.', path: '/admin/categories', icon: 'tags' },
    { title: 'Order management', description: 'Monitor orders across the marketplace.', path: '/admin/orders', icon: 'orders' },
    { title: 'Disputes', description: 'Review and resolve customer/vendor disputes.', path: '/admin/disputes', icon: 'disputes' },
    { title: 'Review moderation', description: 'Review customer feedback before publication.', path: '/admin/reviews', icon: 'reviews' },
    { title: 'Sales reports', description: 'Explore marketplace sales and performance.', path: '/admin/reports', icon: 'reports' }
  ];

  const cards = [
    { label: 'Customers', value: formatCount(stats?.totalCustomers), detail: 'Registered customer accounts', icon: 'users' },
    { label: 'Vendors', value: formatCount(stats?.totalVendors), detail: 'Registered vendor accounts', icon: 'store' },
    { label: 'Products', value: formatCount(stats?.totalProducts), detail: 'Marketplace product listings', icon: 'package' },
    { label: "Today's orders", value: formatCount(stats?.todayOrders), detail: 'Orders placed today', icon: 'orders' },
    { label: "Today's revenue", value: formatMoney(stats?.todayRevenue), detail: 'Revenue recorded today', icon: 'reports' },
    { label: 'Pending orders', value: formatCount(stats?.pendingOrders), detail: 'Awaiting further processing', icon: 'orders' },
    { label: 'Pending vendors', value: formatCount(stats?.pendingVendors), detail: 'Awaiting admin approval', icon: 'store' },
    { label: 'Pending reviews', value: formatCount(stats?.pendingReviews), detail: 'Awaiting moderation', icon: 'reviews' }
  ];

  return (
    <AdminDashboardView
      displayName={localStorage.getItem('username') || 'Admin'}
      stats={cards}
      actions={actions}
      loading={loading}
      error={error}
      onRetry={fetchDashboard}
      header={<DashboardShell
        role="admin"
        active="dashboard"
        displayName={localStorage.getItem('username') || 'Admin'}
        navigationItems={[
          { key: 'dashboard', label: 'Overview', path: '/admin-dashboard', icon: 'layout' },
          { key: 'vendors', label: 'Vendors', path: '/admin/vendors', icon: 'users' },
          { key: 'categories', label: 'Categories', path: '/admin/categories', icon: 'grid' },
          { key: 'orders', label: 'Orders', path: '/admin/orders', icon: 'orders' },
          { key: 'disputes', label: 'Disputes', path: '/admin/disputes', icon: 'scale' },
          { key: 'reviews', label: 'Reviews', path: '/admin/reviews', icon: 'star' },
          { key: 'reports', label: 'Reports', path: '/admin/reports', icon: 'chart' }
        ]}
        accountTools={<button type="button" className="demo-dashboard-logout api-dashboard-logout" onClick={signOut}>Sign out</button>}
      />}
    />
  );
}

export default AdminDashboard;
