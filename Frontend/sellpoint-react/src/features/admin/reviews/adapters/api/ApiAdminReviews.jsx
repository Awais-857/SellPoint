import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../../../../services/api';
import DashboardShell from '../../../../../components/DashboardShell';
import AdminReviewsView from '../../views/AdminReviewsView';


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
      throw new Error(err.response?.data?.message || 'The review could not be updated. Please try again.', { cause: err });
    } finally {
      setActionLoading(false);
    }
  };

  return <div className="demo-admin-page">
    <DashboardShell role="admin" active="reviews" displayName={localStorage.getItem('username') || 'Admin'} accountEmail={localStorage.getItem('userEmail') || ''} onSignOut={() => { localStorage.clear(); navigate('/login', { replace: true }); }} />
    <section className="sp-admin-content">
      <AdminReviewsView reviews={reviews} loading={loading} error={error} message={message} actionLoading={actionLoading} onRetry={loadReviews} onModerate={moderate} />
    </section>
  </div>;
}
