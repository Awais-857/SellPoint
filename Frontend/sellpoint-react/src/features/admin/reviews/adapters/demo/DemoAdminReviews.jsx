import React, { useMemo, useState } from 'react';
import { useDemo } from '../../../../../demo/DemoProvider';
import { moderateAdminReview } from '../../../../../demo/demoAdminService';
import DemoAdminPage from '../../../components/DemoAdminPage';
import AdminReviewsView from '../../views/AdminReviewsView';

export default function DemoAdminReviews() {
  const { demoState, updateDemoState } = useDemo();
  const [message, setMessage] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const reviews = useMemo(() => demoState.reviews.map(review => ({
    ...review,
    createdAt: review.createdAt || review.createdDate,
    status: review.status || 'Pending'
  })), [demoState.reviews]);

  const moderate = (reviewId, decision, reason = '') => {
    setActionLoading(true);
    setMessage('');
    try {
      updateDemoState(current => moderateAdminReview(current, reviewId, decision, reason));
      setMessage(decision === 'Removed' ? 'Review removed from the marketplace.' : `Review ${decision.toLowerCase()}.`);
      return Promise.resolve();
    } catch (error) {
      return Promise.reject(error);
    } finally {
      setActionLoading(false);
    }
  };

  return <DemoAdminPage active="reviews">
    <AdminReviewsView reviews={reviews} message={message} actionLoading={actionLoading} onModerate={moderate} />
  </DemoAdminPage>;
}
