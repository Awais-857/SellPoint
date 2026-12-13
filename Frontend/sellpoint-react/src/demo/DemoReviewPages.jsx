import React, { useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useDemo } from './DemoProvider';
import {
  getEligibleDemoReviewItems,
  getVendorDemoReviews,
  respondToDemoReview,
  submitDemoReview
} from './demoReviewService';
import './demoCustomer.css';
import './demoVendor.css';
import { VendorPage } from './DemoVendorPages';
import DemoCustomerHeader from './DemoCustomerHeader';
import CustomerFooter from '../components/CustomerFooter';
import CustomerPageLayout from '../components/CustomerPageLayout';
import CustomerPageHeading from '../components/CustomerPageHeading';
import CustomerAccountLayout from '../components/CustomerAccountLayout';
import customerStyles from './DemoCustomerReviews.module.css';

const dateLabel = value => value ? new Date(value).toLocaleDateString() : 'date unavailable';

function ReviewHeader() { return <DemoCustomerHeader />; }

export function DemoCustomerReviewsPage() {
  const navigate = useNavigate();
  const { session, demoState } = useDemo();
  const eligible = getEligibleDemoReviewItems(demoState, session.userId);
  const existing = demoState.reviews.filter(review => review.customerId === session.userId).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  return <CustomerPageLayout header={<DemoCustomerHeader />} footer={<CustomerFooter />}>
    <CustomerPageHeading eyebrow="CUSTOMER ACCOUNT" title="My product reviews" description="Reviews can be submitted for delivered purchases. Each purchased item can be reviewed once." />
    <CustomerAccountLayout active="reviews">
      <div className={customerStyles.content}>
        <section className={customerStyles.panel}><h2>Purchases waiting for your review</h2>
          {eligible.length ? <div className={customerStyles.list}>{eligible.map(item => <article className={`${customerStyles.card} ${customerStyles.purchaseCard}`} key={item.orderItemId}>
            <div className={customerStyles.purchaseDetails}>
              <strong className={customerStyles.productName}>{item.productName}{item.variantName ? ` — ${item.variantName}` : ''}</strong>
              <small className={customerStyles.purchaseMeta}>Order #{item.orderId} <span aria-hidden="true">·</span> Delivered {dateLabel(item.deliveredAt)}</small>
            </div>
            <div className={customerStyles.purchaseActions}>
              <button className={customerStyles.primary} onClick={() => navigate(`/product/${item.productId}/review?orderItemId=${item.orderItemId}`, { state: { orderItemId: item.orderItemId } })}>Write a review</button>
            </div>
          </article>)}</div> : <div className={customerStyles.empty}><h3>No purchases waiting for a review</h3><p>Once an order item is marked delivered, you can share your experience here.</p><button className={customerStyles.secondary} onClick={() => navigate('/order-history')}>View my orders</button></div>}
        <section className={customerStyles.panel}><h2>Your submitted reviews</h2>
          {existing.length ? <div className={customerStyles.list}>{existing.map(review => <article className={`${customerStyles.card} ${customerStyles.reviewCard}`} key={review.reviewId}>
            <div className={customerStyles.reviewHeading}>
              <strong className={customerStyles.productName}>{review.productName}</strong>
              <span className={customerStyles.stars} aria-label={`${review.rating} out of 5 stars`}>{'★'.repeat(review.rating)}{'☆'.repeat(5-review.rating)}</span>
            </div>
            <p className={customerStyles.reviewComment}>{review.comment || 'No written comment.'}</p>
            <div className={customerStyles.meta}>
              <span>{dateLabel(review.createdAt)}</span>
              <span className={`${customerStyles.status} ${customerStyles[`status_${String(review.status || '').toLowerCase()}`] || ''}`}>{review.status}</span>
              {review.verifiedPurchase && <span className={customerStyles.verified}>Verified purchase</span>}
            </div>
            {review.moderationReason && <p className={customerStyles.moderation}>{review.moderationReason}</p>}
            {review.vendorResponse && <div className={customerStyles.response}>
              <strong>Response from {review.vendorResponse.vendorName}</strong>
              <p>{review.vendorResponse.comment}</p>
              <small>{dateLabel(review.vendorResponse.respondedAt)}</small>
            </div>}
          </article>)}</div> : <div className={customerStyles.empty}><h3>You haven't submitted any reviews yet</h3><p>Your reviews will appear here after you share feedback on a delivered purchase.</p></div>}
        <section className={customerStyles.panel}><h2>Your submitted reviews</h2>
          {existing.length ? <div className={customerStyles.list}>{existing.map(review => <article className={customerStyles.card} key={review.reviewId}>
            <div className={customerStyles.reviewHeading}><strong>{review.productName}</strong><span className={customerStyles.stars}>{'★'.repeat(review.rating)}{'☆'.repeat(5-review.rating)}</span></div>
            <p>{review.comment || 'No written comment.'}</p>
            <div className={customerStyles.meta}><span>{dateLabel(review.createdAt)}</span><span className={customerStyles.status}>{review.status}</span>{review.verifiedPurchase && <span>Verified purchase</span>}</div>
            {review.moderationReason && <p className={customerStyles.moderation}>{review.moderationReason}</p>}
            {review.vendorResponse && <div className={customerStyles.response}><strong>Response from {review.vendorResponse.vendorName}</strong><p>{review.vendorResponse.comment}</p><small>{dateLabel(review.vendorResponse.respondedAt)}</small></div>}
          </article>)}</div> : <div className={customerStyles.empty}><h3>You haven't submitted any reviews yet</h3><p>Your reviews will appear here after you share feedback on a delivered purchase.</p></div>}
        </section>
      </div>
    </CustomerAccountLayout>
  </CustomerPageLayout>;
}

export function DemoReviewForm() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { session, demoState, updateDemoState } = useDemo();
  const orderItemId = new URLSearchParams(location.search).get('orderItemId') || location.state?.orderItemId;
  const purchase = getEligibleDemoReviewItems(demoState, session.userId).find(item =>
    Number(item.productId) === Number(id) && Number(item.orderItemId) === Number(orderItemId)
  );
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const submit = event => {
    event.preventDefault();
    try {
      updateDemoState(currentState => submitDemoReview(currentState, session, id, orderItemId, rating, comment));
      setSuccess(true); setError('');
    } catch (err) { setError(err.message); }
  };
  if (success) return <main className="demo-shop-page"><ReviewHeader /><section className="demo-shop-content demo-review-success"><div className="demo-success-mark">✓</div><h1>Thank you for your review!</h1><p>Your review is saved and awaiting admin approval. It will appear publicly after moderation.</p><button className="demo-primary-button" onClick={() => navigate('/customer/reviews')}>View my reviews</button></section></main>;
  if (!purchase) return <main className="demo-shop-page"><ReviewHeader /><section className="demo-shop-content"><h1>Review unavailable</h1><p className="demo-shop-muted">A review requires a delivered purchase that has not already been reviewed.</p><button className="demo-outline-button" onClick={() => navigate('/customer/reviews')}>Back to my reviews</button></section></main>;
  return <main className="demo-shop-page"><ReviewHeader /><section className="demo-shop-content">
    <p className="demo-shop-eyebrow">VERIFIED PURCHASE</p><h1>Write a product review</h1>
    <form className="demo-shop-card demo-review-form" onSubmit={submit}>
      <h2>{purchase.productName}{purchase.variantName ? ` — ${purchase.variantName}` : ''}</h2><p className="demo-shop-muted">Order #{purchase.orderId} · Delivered purchase</p>
      <fieldset><legend>Your rating</legend><div className="demo-review-rating-picker">{[1,2,3,4,5].map(value=><button type="button" key={value} aria-label={`${value} star${value===1?'':'s'}`} aria-pressed={rating===value} className={value<=rating?'selected':''} onClick={()=>setRating(value)}>★</button>)}</div><small>{rating} out of 5 stars</small></fieldset>
      <label>Your review (optional)<textarea value={comment} onChange={event=>setComment(event.target.value)} maxLength={1000} rows={5} placeholder="Share your experience with this product..." /></label><small>{comment.length}/1000 characters</small>
      {error && <p className="demo-shop-error" role="alert">{error}</p>}
      <div className="demo-shop-actions"><button className="demo-primary-button" type="submit">Submit review</button><button className="demo-outline-button" type="button" onClick={()=>navigate('/customer/reviews')}>Cancel</button></div>
    </form>
  </section></main>;
}

export function DemoVendorReviewsPage() {
  const { session, demoState, updateDemoState } = useDemo();
  const [drafts, setDrafts] = useState({});
  const [message, setMessage] = useState('');
  const reviews = getVendorDemoReviews(demoState, session.vendorId);
  const reply = reviewId => {
    try {
      updateDemoState(currentState => respondToDemoReview(currentState, session.vendorId, reviewId, drafts[reviewId] || ''));
      setDrafts(current => ({ ...current, [reviewId]: '' }));
      setMessage('Your response has been published.');
    } catch (err) { setMessage(err.message); }
  };
  return <VendorPage active="reviews" eyebrow="CUSTOMER FEEDBACK" title="Product reviews" description="Review feedback for products sold by your store. You can respond after an admin approves a review.">
    {message && <p className="demo-vendor-alert" role="status">{message}</p>}
    {reviews.length ? <div className="demo-vendor-review-list">{reviews.map(review=><article className="demo-vendor-review-card" key={review.reviewId}>
      <div className="demo-vendor-review-heading"><div><strong>{review.productName}</strong><small>{review.customerName} · {dateLabel(review.createdAt)}</small></div><span className={`demo-review-status ${review.status.toLowerCase()}`}>{review.status}</span></div>
      <div className="demo-review-stars">{'★'.repeat(review.rating)}{'☆'.repeat(5-review.rating)}</div><p>{review.comment || 'No written comment.'}</p>
      {review.verifiedPurchase && <small>Verified purchase</small>}
      {review.vendorResponse ? <div className="demo-vendor-review-response"><strong>Your response</strong><p>{review.vendorResponse.comment}</p><small>{dateLabel(review.vendorResponse.respondedAt)}</small></div> : review.status === 'Approved' ? <div className="demo-vendor-review-reply"><label htmlFor={`reply-${review.reviewId}`}>Write a public response</label><textarea id={`reply-${review.reviewId}`} rows={3} maxLength={1000} value={drafts[review.reviewId] || ''} onChange={event=>setDrafts(current=>({...current,[review.reviewId]:event.target.value}))} placeholder="Thank the customer or address their feedback..." /><button className="demo-vendor-primary" onClick={()=>reply(review.reviewId)}>Publish response</button></div> : <p className="demo-shop-muted">A response will be available after approval.</p>}
    </article>)}</div> : <div className="demo-vendor-empty">No product reviews have been submitted for your store yet.</div>}
  </VendorPage>;
}
