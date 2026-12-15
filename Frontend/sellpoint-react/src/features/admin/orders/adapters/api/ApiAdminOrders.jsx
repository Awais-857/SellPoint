import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../../../../services/api';
import DashboardShell from '../../../../../components/DashboardShell';
import AdminOrdersView, { ORDER_FILTERS } from '../../views/AdminOrdersView';

const navigationItems = [
  { key: 'dashboard', label: 'Overview', path: '/admin-dashboard', icon: 'layout' },
  { key: 'vendors', label: 'Vendors', path: '/admin/vendors', icon: 'users' },
  { key: 'categories', label: 'Categories', path: '/admin/categories', icon: 'grid' },
  { key: 'orders', label: 'Orders', path: '/admin/orders', icon: 'orders' },
  { key: 'disputes', label: 'Disputes', path: '/admin/disputes', icon: 'scale' },
  { key: 'reviews', label: 'Reviews', path: '/admin/reviews', icon: 'star' },
  { key: 'reports', label: 'Reports', path: '/admin/reports', icon: 'chart' }
];

export default function ApiAdminOrders() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState('');

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get('/admin/orders', { params: { status: filter === 'All' ? undefined : filter, page: 1, pageSize: 50 } });
      setOrders(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      setOrders([]);
      setError(err.response?.data?.message || 'We could not load orders. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => { loadOrders(); }, [loadOrders]);

  const viewOrder = async orderId => {
    setDetail(null);
    setDetailError('');
    setDetailLoading(true);
    try {
      const response = await api.get(`/admin/orders/${orderId}`);
      setDetail(response.data);
    } catch (err) {
      setDetailError(err.response?.data?.message || 'We could not load this order. Please try again.');
    } finally {
      setDetailLoading(false);
    }
  };

  return <div className="demo-admin-page">
    <DashboardShell role="admin" active="orders" displayName={localStorage.getItem('username') || 'Admin'} accountEmail={localStorage.getItem('userEmail') || ''} navigationItems={navigationItems} onSignOut={() => { localStorage.clear(); navigate('/login', { replace: true }); }} />
    <section className="sp-admin-content">
      <AdminOrdersView
        orders={orders} filter={filter} loading={loading} error={error} detail={detail}
        detailLoading={detailLoading} onFilterChange={value => { if (ORDER_FILTERS.includes(value)) setFilter(value); }}
        onRetry={loadOrders} onViewOrder={viewOrder} onCloseDetail={() => { setDetail(null); setDetailError(''); }}
      />
      {detailError && <div role="alert" className="sp-admin-content"><p>{detailError}</p><button type="button" onClick={() => setDetailError('')}>Dismiss</button></div>}
    </section>
  </div>;
}
