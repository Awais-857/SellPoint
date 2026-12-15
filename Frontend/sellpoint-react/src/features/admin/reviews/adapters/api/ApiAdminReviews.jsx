import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../../../../services/api';
import DashboardShell from '../../../../../components/DashboardShell';
import AdminReviewsView from '../../views/AdminReviewsView';

const navigationItems = [
  { key: 'dashboard', label: 'Overview', path: '/admin-dashboard', icon: 'layout' },
  { key: 'vendors', label: 'Vendors', path: '/admin/vendors', icon: 'users' },
  { key: 'categories', label: 'Categories', path: '/admin/categories', icon: 'grid' },
  { key: 'orders', label: 'Orders', path: '/admin/orders', icon: 'orders' },
  { key: 'disputes', label: 'Disputes', path: '/admin/disputes', icon: 'scale' },
  { key: 'reviews', label: 'Reviews', path: '/admin/reviews', icon: 'star' },
  { key: 'reports', label: 'Reports', path: '/admin/reports', icon: 'chart' }
];

export default function ApiAdminReviews() {
  const navigate = useNavigate();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const loadReviews = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get('/admin/reviews', { params: { status: 'All' } });
      setReviews(Array.isArray(response.data) ? response.data.map(review => ({
        ...review,
        createdAt: review.createdDate || review.createdAt,
        status: review.status || 'Pending'
      })) : []);
    } catch (err) {
      setError(err.response?.data?.message || 'We could not load reviews. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadReviews(); }, [loadReviews]);

  const moderate = async (reviewId, decision, reason = '') => {
    setActionLoading(true);
    setMessage('');
    try {
      await api.put(`/admin/reviews/${reviewId}/moderate`, { decision, reason: decision === 'Rejected' ? reason : null });
      setMessage(decision === 'Removed' ? 'Review removed from the marketplace.' : `Review ${decision.toLowerCase()}.`);
      await loadReviews();
    } catch (err) {
      throw new Error(err.response?.data?.message || 'The review could not be updated. Please try again.');
    } finally {
      setActionLoading(false);
    }
  };

  return <div className="demo-admin-page">
    <DashboardShell role="admin" active="reviews" displayName={localStorage.getItem('username') || 'Admin'} accountEmail={localStorage.getItem('userEmail') || ''} navigationItems={navigationItems} onSignOut={() => { localStorage.clear(); navigate('/login', { replace: true }); }} />
    <section className="sp-admin-content">
      <AdminReviewsView reviews={reviews} loading={loading} error={error} message={message} actionLoading={actionLoading} onRetry={loadReviews} onModerate={moderate} />
    </section>
  </div>;
}
