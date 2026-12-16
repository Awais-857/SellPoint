import React from 'react';
import { ArrowRight, CheckCircle2, CircleX, CreditCard, MapPin, Package, ShoppingBag, Truck } from 'lucide-react';
import styles from './CustomerOrderConfirmationView.module.css';

const money = value => `$${Number(value || 0).toFixed(2)}`;
const formatDate = value => {
  if (!value) return 'Not available';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'Not available' : date.toLocaleString();
};

export default function CustomerOrderConfirmationView({
  order,
  items = [],
  loading = false,
  error = '',
  demoNote = '',
  paymentSimulation = null,
  paymentMessage = '',
  onPaymentOutcome,
  onRetry,
  onViewOrders,
  onContinueShopping
}) {
  if (loading) return <section className={styles.state} role="status"><span className={styles.spinner}/><p>Loading your order details…</p></section>;
  if (error || !order) return <section className={styles.state} role="alert">
    <CircleX size={38} aria-hidden="true"/>
    <h1>We couldn't load this order</h1>
    <p>{error || 'The order could not be found.'}</p>
    <div className={styles.actions}>
      {onRetry && <button type="button" onClick={onRetry} className={styles.primary}>Try again</button>}
      <button type="button" onClick={onViewOrders} className={styles.secondary}>View my orders</button>
    </div>
  </section>;

  const failed = String(order.paymentStatus || '').toLowerCase() === 'failed';
  const cancelled = String(order.orderStatus || '').toLowerCase() === 'cancelled';
  const unsuccessful = failed || (cancelled && failed);
  const address = order.shippingAddress || [
    order.recipientName, order.addressLine1, order.addressLine2,
    order.city, order.state, order.zipCode, order.country
  ].filter(Boolean).join(', ');
  const paymentMethod = order.paymentMethod === 'Demo Card (no charge)'
    ? 'Simulated card'
    : order.paymentMethod === 'CashOnDelivery' ? 'Cash on Delivery' : order.paymentMethod || 'Not available';

  return <div className={styles.page}>
    <section className={failed ? styles.heroFailure : styles.hero} aria-live="polite">
      {failed ? <CircleX className={styles.heroIcon} size={48} aria-hidden="true"/> : <CheckCircle2 className={styles.heroIcon} size={48} aria-hidden="true"/>}
      <p className={styles.eyebrow}>{failed ? 'PAYMENT RESULT' : demoNote ? 'DEMO ORDER' : 'ORDER CONFIRMATION'}</p>
      <h1>{failed ? 'Payment was not successful' : 'Thank you for your order!'}</h1>
      <p>{failed
        ? 'Your simulated payment failed and this demo order was cancelled.'
        : 'Your order has been placed. You can review its details below.'}</p>
    </section>

    {demoNote && <p className={styles.demoNote}>{demoNote}</p>}

    <section className={styles.card}>
      <div className={styles.orderMeta}>
        <div><span>Order number</span><strong>#{order.orderId}</strong></div>
        <div><span>Order date</span><strong>{formatDate(order.orderDate)}</strong></div>
        <div><span>Order status</span><strong className={styles.status}>{order.orderStatus || 'Not available'}</strong></div>
        <div><span>Payment status</span><strong className={styles.status}>{order.paymentStatus || 'Not available'}</strong></div>
      </div>
    </section>

    <div className={styles.detailsGrid}>
      <section className={styles.card}>
        <h2><Package size={18}/> Items in your order</h2>
        {items.length ? <div className={styles.items}>
          {items.map((item, index) => {
            const total = item.totalPrice ?? item.itemTotal ?? Number(item.unitPrice || 0) * Number(item.quantity || 0);
            return <article className={styles.item} key={item.orderItemId ?? item.productId ?? index}>
              <div className={styles.productImage}>
                {item.imageUrl ? <img src={item.imageUrl} alt={item.productName || 'Product'}/> : <Package size={22} aria-hidden="true"/>}
              </div>
              <div className={styles.productInfo}>
                <strong>{item.productName || 'Product'}</strong>
                <span>{item.variantName ? `Option: ${item.variantName} · ` : ''}{item.vendorName ? `Sold by ${item.vendorName} · ` : ''}Qty: {item.quantity}</span>
              </div>
              <strong className={styles.itemTotal}>{money(total)}</strong>
            </article>;
          })}
        </div> : <p className={styles.muted}>No item details are available for this order.</p>}
      </section>

      <div className={styles.sideColumn}>
        <section className={styles.card}>
          <h2><CreditCard size={18}/> Payment details</h2>
          <dl>
            <div><dt>Method</dt><dd>{paymentMethod}</dd></div>
            <div><dt>Status</dt><dd>{order.paymentStatus || 'Not available'}</dd></div>
          </dl>
        </section>
        <section className={styles.card}>
          <h2><MapPin size={18}/> Shipping address</h2>
          <p className={styles.address}>{address || 'No shipping address was recorded.'}</p>
        </section>
      </div>
    </div>

    <section className={styles.card}>
      <h2><ShoppingBag size={18}/> Order summary</h2>
      <div className={styles.summary}>
        <div><span>Subtotal</span><strong>{money(order.subtotal ?? order.subTotal)}</strong></div>
        {(Number(order.discountAmount ?? order.couponDiscount) || 0) > 0 && <div><span>{order.couponCode ? `Coupon discount · ${order.couponCode}` : 'Discount'}</span><strong>−{money(order.discountAmount ?? order.couponDiscount)}</strong></div>}
        <div><span>Shipping</span><strong>{money(order.shipping ?? order.shippingCost)}</strong></div>
        <div><span>Tax</span><strong>{money(order.tax ?? order.taxAmount)}</strong></div>
        <div className={styles.grandTotal}><span>Total</span><strong>{money(order.totalAmount)}</strong></div>
      </div>
    </section>

    {paymentSimulation && <section className={styles.paymentSimulation}>
      <div><h2>Complete simulated payment</h2><p>This is a demonstration only. No card details are requested and no money is charged.</p></div>
      <div className={styles.actions}>
        <button type="button" className={styles.primary} onClick={() => onPaymentOutcome?.('Success')}>Simulate successful payment</button>
        <button type="button" className={styles.danger} onClick={() => onPaymentOutcome?.('Failure')}>Simulate failed payment</button>
      </div>
    </section>}

    {paymentMessage && <p className={styles.feedback} role="status">{paymentMessage}</p>}

    {!failed && <section className={styles.nextStep}>
      <Truck size={20} aria-hidden="true"/>
      <div><strong>What's next?</strong><p>Check your order history for the latest order and payment status updates.</p></div>
    </section>}

    <div className={styles.actions}>
      <button type="button" className={styles.primary} onClick={onViewOrders}>View my orders <ArrowRight size={16}/></button>
      <button type="button" className={styles.secondary} onClick={onContinueShopping}>Continue shopping</button>
    </div>
  </div>;
}
