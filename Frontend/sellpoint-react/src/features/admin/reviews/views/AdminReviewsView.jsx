import React, { useMemo, useState } from 'react';
import { Check, X, Trash2, Star, RefreshCw, ShieldCheck } from 'lucide-react';
import { Button, Alert, PageHeading, EmptyState } from '../../../../components/common/ui';
import styles from './AdminReviewsView.module.css';

const STATUSES = ['Pending', 'Approved', 'Rejected', 'Removed', 'All'];
const ratingValue = value => Math.max(0, Math.min(5, Number(value) || 0));
const dateLabel = value => value ? new Date(value).toLocaleDateString() : 'Date unavailable';

export default function AdminReviewsView({
  reviews = [], loading = false, error = '', message = '', actionLoading = false,
  onRetry, onModerate
}) {
  const [filter, setFilter] = useState('Pending');
  const [decision, setDecision] = useState(null);
  const [reason, setReason] = useState('');
  const [formError, setFormError] = useState('');

  const counts = useMemo(() => STATUSES.reduce((result, status) => {
    result[status] = status === 'All' ? reviews.length : reviews.filter(review => review.status === status).length;
    return result;
  }, {}), [reviews]);
  const visibleReviews = useMemo(
    () => reviews.filter(review => filter === 'All' || review.status === filter),
    [reviews, filter]
  );

  const openDecision = (review, type) => {
    setDecision({ review, type });
    setReason('');
    setFormError('');
  };
  const closeDecision = () => {
    if (actionLoading) return;
    setDecision(null);
    setReason('');
    setFormError('');
  };
  const submitDecision = async event => {
    event.preventDefault();
    if (!decision) return;
    try {
      await onModerate(decision.review.reviewId, decision.type, reason.trim());
      setDecision(null);
      setReason('');
      setFormError('');
    } catch (err) {
      setFormError(err.message || 'The review could not be updated. Please try again.');
    }
  };

  return <main className={styles.page}>
    <PageHeading eyebrow="CONTENT MODERATION" title="Review moderation" description="Review customer feedback, manage publication status and remove content when necessary." />
    <section className={styles.filterPanel} aria-label="Review status filters">
      <div className={styles.filterHeading}>
        <div><h2>Reviews</h2><p>Filter reviews by their moderation status.</p></div>
        <span>{visibleReviews.length} shown</span>
      </div>
      <div className={styles.filters}>
        {STATUSES.map(status => <button key={status} type="button" className={filter === status ? styles.activeFilter : ''} aria-pressed={filter === status} onClick={() => setFilter(status)}>
          {status}<span>{counts[status]}</span>
        </button>)}
      </div>
    </section>

    {message && <Alert tone="success" role="status">{message}</Alert>}
    {error && <Alert tone="danger" role="alert">{error} {onRetry && <Button size="sm" variant="secondary" onClick={onRetry}><RefreshCw size={14}/> Try again</Button>}</Alert>}

    {loading ? <div className={styles.state} role="status">Loading reviews…</div> :
      visibleReviews.length === 0 ? <EmptyState title={filter === 'All' ? 'No reviews yet' : `No ${filter.toLowerCase()} reviews`} description={filter === 'Pending' ? 'New customer reviews will appear here when they are ready for moderation.' : 'There are no reviews in this status.'} /> :
      <div className={styles.list}>
        {visibleReviews.map(review => <article className={styles.card} key={review.reviewId}>
          <header className={styles.cardHeader}>
            <div className={styles.productBlock}>
              <h3>{review.productName || 'Product unavailable'}</h3>
              <span className={styles.rating} aria-label={`${ratingValue(review.rating)} out of 5 stars`}>
                {Array.from({ length: 5 }, (_, index) => <Star key={index} size={15} fill={index < ratingValue(review.rating) ? 'currentColor' : 'none'} />)}
              </span>
            </div>
            <span className={styles.status} data-status={(review.status || 'Pending').toLowerCase()}>{review.status || 'Pending'}</span>
          </header>
          <div className={styles.meta}><span>{review.customerName || 'Customer'}</span><span>{dateLabel(review.createdAt)}</span>{review.verifiedPurchase != null && <span>{review.verifiedPurchase ? 'Verified purchase' : 'Sample review'}</span>}</div>
          <p className={styles.comment}>{review.comment || 'No comment provided.'}</p>
          {review.vendorResponse && <div className={styles.vendorResponse}><strong>Vendor response · {review.vendorResponse.vendorName || 'Vendor'}</strong><p>{review.vendorResponse.comment}</p></div>}
          {review.moderationReason && <p className={styles.reason}><strong>Moderation reason:</strong> {review.moderationReason}</p>}
          <footer className={styles.actions}>
            <span>{review.status === 'Pending' ? 'Awaiting moderation' : `Status: ${review.status}`}</span>
            <div>
              {review.status === 'Pending' && <>
                <Button size="sm" onClick={() => openDecision(review, 'Approved')} disabled={actionLoading}><Check size={15}/> Approve</Button>
                <Button size="sm" variant="danger" onClick={() => openDecision(review, 'Rejected')} disabled={actionLoading}><X size={15}/> Reject</Button>
              </>}
              {['Approved', 'Rejected'].includes(review.status) && <Button size="sm" variant="danger" onClick={() => openDecision(review, 'Removed')} disabled={actionLoading}><Trash2 size={15}/> Remove</Button>}
              {review.status === 'Removed' && <span className={styles.removedLabel}><ShieldCheck size={14}/> Removed from marketplace</span>}
            </div>
          </footer>
        </article>)}
      </div>}

    {decision && <div className={styles.backdrop} onMouseDown={event => { if (event.target === event.currentTarget) closeDecision(); }}>
      <section className={styles.dialog} role="dialog" aria-modal="true" aria-labelledby="moderation-title">
        <header><div><p>CONFIRM MODERATION</p><h2 id="moderation-title">{decision.type === 'Approved' ? 'Approve review?' : decision.type === 'Rejected' ? 'Reject review?' : 'Remove review?'}</h2></div><button type="button" onClick={closeDecision} disabled={actionLoading} aria-label="Close dialog"><X size={19}/></button></header>
        <p><strong>{decision.review.productName || 'This review'}</strong> by {decision.review.customerName || 'the customer'}.</p>
        {decision.type === 'Rejected' && <label className={styles.reasonField}>Reason (optional)<textarea rows="3" maxLength="500" value={reason} onChange={event => setReason(event.target.value)} placeholder="Add a short explanation for the rejection." /></label>}
        {decision.type === 'Removed' && <p>This review will no longer be displayed as public marketplace feedback.</p>}
        {formError && <Alert tone="danger" role="alert">{formError}</Alert>}
        <footer><Button variant="secondary" disabled={actionLoading} onClick={closeDecision}>Cancel</Button><Button variant={decision.type === 'Rejected' || decision.type === 'Removed' ? 'danger' : 'primary'} disabled={actionLoading} onClick={submitDecision}>{actionLoading ? 'Saving…' : `Confirm ${decision.type.toLowerCase()}`}</Button></footer>
      </section>
    </div>}
  </main>;
}
