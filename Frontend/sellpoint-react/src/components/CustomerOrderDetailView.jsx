import React from 'react';
import { Package, MapPin, CreditCard, CalendarDays, Truck, CircleHelp } from 'lucide-react';
import styles from './CustomerOrderDetailView.module.css';

const money = value => `$${Number(value || 0).toFixed(2)}`;
const date = value => value ? new Date(value).toLocaleString() : 'Not available';

export default function CustomerOrderDetailView({
  order, items = [], subtotal, shipping, tax, discount = 0, discountLabel = 'Discount',
  mode = 'api', paymentReference, demoNote, trackingNumber, estimatedDelivery,
  onProductClick, canReviewItem = () => false, onToggleReview, renderReviewForm,
  onTrack, onCancel, onReorder, cancelling = false, disputeOpen = false,
  disputeReason = '', onDisputeReasonChange, onDisputeToggle, onDisputeSubmit,
  feedback = '', feedbackRole = 'status', supportEmail = 'support@sellpoint.com'
}) {
  if (!order) return null;
  const status = String(order.orderStatus || '').toLowerCase();
  const canCancel = ['pending','confirmed'].includes(status);
  const canTrack = status === 'shipped';
  const canReorder = status === 'delivered';
  const canDispute = !['cancelled','delivered'].includes(status);
  const address = order.shippingAddress || [
    order.addressLine1, order.addressLine2, order.city, order.state,
    order.zipCode, order.country
  ].filter(Boolean).join(', ');

  return <div className={styles.page}>
    <header className={styles.heading}>
      <p className={styles.eyebrow}>CUSTOMER ACCOUNT</p>
      <h1>Order details</h1>
      <p>Order #{order.orderId}</p>
    </header>
    {demoNote && <p className={styles.note}>{demoNote}</p>}
    <section className={styles.grid}>
      <article className={styles.card}>
        <h2><Package size={18}/> Order information</h2>
        <dl>
          <div><dt>Order date</dt><dd>{date(order.orderDate)}</dd></div>
          <div><dt>Order status</dt><dd><span className={styles.badge}>{order.orderStatus}</span></dd></div>
          <div><dt>Payment status</dt><dd><span className={styles.badge}>{order.paymentStatus || 'Not available'}</span></dd></div>
          <div><dt>Payment method</dt><dd>{order.paymentMethod || 'Not available'}</dd></div>
          {trackingNumber && <div><dt>Tracking number</dt><dd>{trackingNumber}</dd></div>}
          {paymentReference && <div><dt>Payment reference</dt><dd>{paymentReference}</dd></div>}
        </dl>
      </article>
      <article className={styles.card}>
        <h2><MapPin size={18}/> Shipping address</h2>
        <p className={styles.recipient}>{order.recipientName || order.shippingAddressSnapshot?.recipientName || ''}</p>
        {order.recipientPhone && <p>{order.recipientPhone}</p>}
        <p>{address || 'No shipping address was recorded.'}</p>
        {estimatedDelivery && <p className={styles.estimate}>Estimated delivery: {date(estimatedDelivery)}</p>}
      </article>
    </section>
    <section className={styles.card}>
      <h2><Package size={18}/> Purchased items</h2>
      <div className={styles.items}>
        {items.map(item => {
          const itemTotal = item.totalPrice ?? item.itemTotal ?? Number(item.unitPrice || 0) * Number(item.quantity || 0);
          const itemStatus = item.itemStatus || order.orderStatus;
          return <article className={styles.item} key={item.orderItemId}>
            <button type="button" className={styles.product} onClick={() => onProductClick?.(item.productId)}>
              <span className={styles.image}>{item.imageUrl ? <img src={item.imageUrl} alt={item.productName}/> : <Package size={22}/>}</span>
              <span><strong>{item.productName}</strong><small>{item.variantName ? `Option: ${item.variantName} · ` : ''}Sold by {item.vendorName || 'Store'}</small></span>
            </button>
            <span className={styles.itemMeta}>{money(item.unitPrice)} × {item.quantity}</span>
            <strong>{money(itemTotal)}</strong>
            <span className={styles.itemStatus}>{itemStatus}</span>
            {canReviewItem(item) && <div className={styles.review}>
              <button type="button" className={styles.link} onClick={() => onToggleReview?.(item)}>{item.reviewOpen ? 'Close review' : 'Write a review'}</button>
              {item.reviewOpen && renderReviewForm?.(item)}
            </div>}
          </article>;
        })}
      </div>
    </section>
    <section className={styles.summaryWrap}>
      <article className={styles.summary}>
        <h2><CreditCard size={18}/> Order summary</h2>
        <div><span>Subtotal</span><strong>{money(subtotal)}</strong></div>
        {discount > 0 && <div><span>{discountLabel}</span><strong>−{money(discount)}</strong></div>}
        <div><span>Shipping</span><strong>{money(shipping)}</strong></div>
        <div><span>Tax</span><strong>{money(tax)}</strong></div>
        <div className={styles.grand}><span>Total</span><strong>{money(order.totalAmount)}</strong></div>
      </article>
    </section>
    <section className={styles.actions} aria-label="Order actions">
      {canTrack && <button type="button" onClick={onTrack}><Truck size={16}/> Track order</button>}
      {canReorder && <button type="button" onClick={onReorder}>Reorder</button>}
      {canCancel && <button type="button" className={styles.cancel} disabled={cancelling} onClick={onCancel}>{cancelling ? 'Cancelling…' : 'Cancel order'}</button>}
      {canDispute && <button type="button" className={styles.secondary} onClick={onDisputeToggle}><CircleHelp size={16}/> Raise a dispute</button>}
    </section>
    {disputeOpen && canDispute && <section className={styles.card}>
      <h2>Tell us what went wrong</h2>
      <label className={styles.disputeLabel}>Reason for dispute
        <textarea rows={4} value={disputeReason} onChange={event => onDisputeReasonChange?.(event.target.value)} placeholder="Explain the issue with your order"/>
      </label>
      <div className={styles.actions}><button type="button" onClick={onDisputeSubmit}>Submit dispute</button><button type="button" className={styles.secondary} onClick={onDisputeToggle}>Cancel</button></div>
    </section>}
    {feedback && <p className={styles.feedback} role={feedbackRole}>{feedback}</p>}
    <section className={styles.help}><h2>Need help with your order?</h2><p>Contact our support team if you have questions or need assistance.</p><a href={`mailto:${supportEmail}`}>{supportEmail}</a></section>
  </div>;
}
