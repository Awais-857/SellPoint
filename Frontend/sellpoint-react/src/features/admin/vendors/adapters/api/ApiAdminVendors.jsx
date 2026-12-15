import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../../../../services/api';
import DashboardShell from '../../../../../components/DashboardShell';
import AdminVendorsView from '../../views/AdminVendorsView';

const navigationItems = [
  { key: 'dashboard', label: 'Overview', path: '/admin-dashboard', icon: 'layout' },
  { key: 'vendors', label: 'Vendors', path: '/admin/vendors', icon: 'users' },
  { key: 'categories', label: 'Categories', path: '/admin/categories', icon: 'grid' },
  { key: 'orders', label: 'Orders', path: '/admin/orders', icon: 'orders' },
  { key: 'disputes', label: 'Disputes', path: '/admin/disputes', icon: 'scale' },
  { key: 'reviews', label: 'Reviews', path: '/admin/reviews', icon: 'star' },
  { key: 'reports', label: 'Reports', path: '/admin/reports', icon: 'chart' }
];

export default function ApiAdminVendors() {
  const navigate = useNavigate();
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [message, setMessage] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const loadVendors = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get('/admin/vendors');
      setVendors(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      setError(err.response?.data?.message || 'We could not load vendors. Please try again.');
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { loadVendors(); }, [loadVendors]);

  const runAction = async (action, successMessage) => {
    setActionLoading(true);
    setActionError('');
    setMessage('');
    try { await action(); setMessage(successMessage); await loadVendors(); }
    catch (err) { setActionError(err.response?.data?.message || 'The vendor action could not be completed. Please try again.'); throw err; }
    finally { setActionLoading(false); }
  };

  const approve = vendor => runAction(() => api.post('/admin/vendors/approve', { userId: vendor.userId, status: 'Approved' }), 'Vendor approved successfully.');
  const reject = (vendor, rejectionReason) => runAction(() => api.post('/admin/vendors/reject', { userId: vendor.userId, status: 'Rejected', rejectionReason }), 'Vendor rejected successfully.');
  const toggleStatus = vendor => runAction(() => api.put(`/admin/vendors/${vendor.userId}/toggle-status`), vendor.isActive ? 'Vendor suspended.' : 'Vendor activated.');

  return <div className="admin-dashboard-page">
    <DashboardShell role="admin" active="vendors" displayName={localStorage.getItem('username') || 'Admin'} accountEmail={localStorage.getItem('userEmail') || ''} navigationItems={navigationItems} onSignOut={() => { localStorage.clear(); navigate('/login', { replace: true }); }} />
    <div className="sp-admin-page"><section className="sp-admin-content">
      <AdminVendorsView vendors={vendors} loading={loading} error={error} actionError={actionError} message={message} actionLoading={actionLoading} onRetry={loadVendors} onApprove={approve} onReject={reject} onToggleStatus={toggleStatus}/>
    </section></div>
  </div>;
}
