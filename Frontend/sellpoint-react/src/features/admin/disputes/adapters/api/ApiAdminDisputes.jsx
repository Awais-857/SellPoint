import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../../../../services/api';
import DashboardShell from '../../../../../components/DashboardShell';
import AdminDisputesView from '../../views/AdminDisputesView';

const navigationItems = [
  { key: 'dashboard', label: 'Overview', path: '/admin-dashboard', icon: 'layout' },
  { key: 'vendors', label: 'Vendors', path: '/admin/vendors', icon: 'users' },
  { key: 'categories', label: 'Categories', path: '/admin/categories', icon: 'grid' },
  { key: 'orders', label: 'Orders', path: '/admin/orders', icon: 'orders' },
  { key: 'disputes', label: 'Disputes', path: '/admin/disputes', icon: 'scale' },
  { key: 'reviews', label: 'Reviews', path: '/admin/reviews', icon: 'star' },
  { key: 'reports', label: 'Reports', path: '/admin/reports', icon: 'chart' }
];

export default function ApiAdminDisputes() {
  const navigate = useNavigate();
  const [disputes, setDisputes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const load = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const response = await api.get('/admin/disputes');
      setDisputes(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      setError(err.response?.data?.message || 'We could not load disputes. Please try again.');
    } finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);
  const decide = async (disputeId, action, adminNotes) => {
    setActionLoading(true); setMessage('');
    try {
      await api.post(`/admin/disputes/resolve/${disputeId}`, { action, adminNotes });
      setMessage(action === 'Refund' ? 'Refund request recorded for manual processing.' : 'Dispute decision saved.');
      await load();
    } catch (err) {
      throw new Error(err.response?.data?.message || 'The dispute decision could not be saved.');
    } finally { setActionLoading(false); }
  };
  return <div className="demo-admin-page">
    <DashboardShell role="admin" active="disputes" displayName={localStorage.getItem('username') || 'Admin'} accountEmail={localStorage.getItem('userEmail') || ''} navigationItems={navigationItems} onSignOut={() => { localStorage.clear(); navigate('/login', { replace: true }); }} />
    <section className="sp-admin-content"><AdminDisputesView disputes={disputes} loading={loading} error={error} message={message} actionLoading={actionLoading} onRetry={load} onDecision={decide} /></section>
  </div>;
}
