import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import VendorDashboardView from './VendorDashboardView';
import DashboardShell from './DashboardShell';

const emptyStats = { totalProducts: 0, activeProducts: 0, totalOrders: 0, totalSales: 0, pendingPayments: 0 };

function VendorDashboard() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [stats, setStats] = useState(emptyStats);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const profileResponse = await api.get('/profile/me');
      const vendorProfile = profileResponse.data;
      setProfile(vendorProfile);

      const [productsResponse, ordersResponse, revenueResponse] = await Promise.all([
        api.get('/vendor/products'),
        api.get('/vendor/orders'),
        api.get('/vendor/revenue/summary')
      ]);
      const products = Array.isArray(productsResponse.data) ? productsResponse.data : [];
      const orders = Array.isArray(ordersResponse.data) ? ordersResponse.data : [];
      const revenue = revenueResponse.data || {};
      setStats({
        totalProducts: products.length,
        activeProducts: products.filter(product => product.isActive === true).length,
        totalOrders: orders.length,
        totalSales: Number(revenue.totalSales || 0),
        pendingPayments: Number(revenue.pendingPayments || 0)
      });
    } catch (err) {
      console.error('Failed to load vendor dashboard', err);
      setError('We could not load your store information. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!localStorage.getItem('token')) {
      navigate('/login', { replace: true });
      return;
    }
    if (localStorage.getItem('userType') !== 'Vendor') {
      navigate('/dashboard', { replace: true });
      return;
    }
    fetchDashboard();
  }, [navigate, fetchDashboard]);

  const signOut = () => {
    localStorage.clear();
    navigate('/login', { replace: true });
  };

  const status = profile?.approvalStatus || 'Pending';
  const effectiveStatus = status === 'Approved' && profile?.isActive === false ? 'Suspended' : status;
  const statusMessage = effectiveStatus === 'Pending'
    ? 'Your vendor application is awaiting admin approval. Product management and public listings are unavailable until it is approved.'
    : effectiveStatus === 'Rejected'
      ? (profile?.rejectionReason || 'Your vendor application was rejected. Please review your application details.')
      : effectiveStatus === 'Suspended'
        ? 'This vendor account is suspended. Its public store and product listings are hidden.'
        : '';

  return <VendorDashboardView
    displayName={localStorage.getItem('username') || 'Vendor'}
    businessName={profile?.businessName}
    status={effectiveStatus}
    statusMessage={statusMessage}
    storeInfo={[
      { label: 'Business name', value: profile?.businessName },
      { label: 'Business email', value: profile?.businessEmail },
      { label: 'Website', value: profile?.website }
    ]}
    stats={stats}
    loading={loading}
    error={error}
    onRetry={fetchDashboard}
    header={<DashboardShell
      role="vendor"
      active="dashboard"
      navigationItems={[
        { key: 'dashboard', label: 'Overview', path: '/vendor-dashboard', icon: 'layout' },
        { key: 'products', label: 'Products', path: '/vendor/products', icon: 'package' },
        { key: 'orders', label: 'Orders', path: '/vendor/orders', icon: 'orders' },
        { key: 'revenue', label: 'Revenue', path: '/vendor/revenue', icon: 'chart' }
      ]}
      displayName={localStorage.getItem('username') || 'Vendor'}
      accountTools={<button type="button" className="demo-dashboard-logout api-dashboard-logout" onClick={signOut}>Sign out</button>}
    />}
  />;
}

export default VendorDashboard;
