import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import DashboardShell from './DashboardShell';
import styles from './AdminReviews.module.css';

function AdminReviews() {
    const navigate = useNavigate();
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const fetchPendingReviews = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            const response = await api.get('/admin/reviews/pending');
            setReviews(Array.isArray(response.data) ? response.data : []);
        } catch (err) {
            setError('Failed to load pending reviews. Please try again.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        const token = localStorage.getItem('token');
        const userType = localStorage.getItem('userType');
        if (!token || userType !== 'Admin') {
            navigate('/login', { replace: true });
            return;
        }
        fetchPendingReviews();
    }, [fetchPendingReviews, navigate]);

    const handleApprove = async reviewId => {
        try {
            const response = await api.put(`/admin/reviews/${reviewId}/approve`);
            if (response.status === 200) {
                setReviews(current => current.filter(review => review.reviewId !== reviewId));
                setError('');
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to approve review. Please try again.');
        }
    };

    const signOut = () => {
        localStorage.clear();
        navigate('/login', { replace: true });
    };

    return (
        <div className={styles['admin-reviews-page']}>
            <DashboardShell
                role="admin"
                active="reviews"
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
            />

            <main className={styles['admin-reviews-main']}>
                <header className={styles['page-heading']}>
                    <div>
                        <p className={styles.eyebrow}>CONTENT MODERATION</p>
                        <h1>Pending reviews</h1>
                        <p className={styles.description}>Review customer feedback before it is published on the marketplace.</p>
                    </div>
                    <span className={styles.count}>{reviews.length} pending</span>
                </header>

                {error && (
                    <div className={styles.error} role="alert">
                        <p>{error}</p>
                        <button type="button" onClick={fetchPendingReviews}>Try again</button>
                    </div>
                )}

                {loading ? (
                    <div className={styles.message} role="status">Loading pending reviews…</div>
                ) : reviews.length === 0 ? (
                    <div className={styles['no-reviews']} role="status">
                        <strong>You're all caught up.</strong>
                        <span>There are no pending reviews to moderate.</span>
                    </div>
                ) : (
                    <div className={styles['reviews-list']}>
                        {reviews.map(review => (
                            <article key={review.reviewId} className={styles['review-card']}>
                                <div className={styles['review-header']}>
                                    <div className={styles['review-product']}>
                                        <strong>{review.productName}</strong>
                                        <span className={styles.rating} aria-label={`${review.rating} out of 5 stars`}>
                                            {'★'.repeat(Math.max(0, Math.min(5, Number(review.rating) || 0)))}
                                            {'☆'.repeat(5 - Math.max(0, Math.min(5, Number(review.rating) || 0)))}
                                        </span>
                                    </div>
                                    <div className={styles.metadata}>
                                        <span>{review.customerName}</span>
                                        <span>{review.createdDate ? new Date(review.createdDate).toLocaleDateString() : 'Date unavailable'}</span>
                                    </div>
                                </div>
                                <p className={styles['review-comment']}>{review.comment || 'No comment provided.'}</p>
                                <div className={styles['review-actions']}>
                                    <span className={styles.pending}>Pending moderation</span>
                                    <button type="button" onClick={() => handleApprove(review.reviewId)}>Approve review</button>
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
}

export default AdminReviews;