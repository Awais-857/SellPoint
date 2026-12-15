import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../../../../services/api';
import DashboardShell from '../../../../../components/DashboardShell';
import AdminVendorsView from '../../views/AdminVendorsView';


export default function ApiAdminVendors() {
  const navigate = useNavigate();
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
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
    setMessage('');
    try { await action(); setMessage(successMessage); await loadVendors(); }
    catch (err) { throw err; }
    finally { setActionLoading(false); }
  };

  const approve = vendor => runAction(() => api.post('/admin/vendors/approve', { userId: vendor.userId, status: 'Approved' }), 'Vendor approved successfully.');
  const reject = (vendor, rejectionReason) => runAction(() => api.post('/admin/vendors/reject', { userId: vendor.userId, status: 'Rejected', rejectionReason }), 'Vendor rejected successfully.');
  const toggleStatus = vendor => runAction(() => api.put(`/admin/vendors/${vendor.userId}/toggle-status`), vendor.isActive ? 'Vendor suspended.' : 'Vendor activated.');

  return <div className="demo-admin-page">
    <DashboardShell role="admin" active="vendors" displayName={localStorage.getItem('username') || 'Admin'} accountEmail={localStorage.getItem('userEmail') || ''} onSignOut={() => { localStorage.clear(); navigate('/login', { replace: true }); }} />
    <section className="sp-admin-content">
      <AdminVendorsView vendors={vendors} loading={loading} error={error} message={message} actionLoading={actionLoading} onRetry={loadVendors} onApprove={approve} onReject={reject} onToggleStatus={toggleStatus}/>
    </section>
  </div>;
}
