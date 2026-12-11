import React, { useEffect, useMemo, useState } from 'react';
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { catalogService } from '../services/catalogService';
import { useDemo } from './DemoProvider';
import { addToCart, clearCart, getCart } from '../services/cartHelper';
import { addDemoDispute, buildDemoOrder, calculateDemoCartSummary, cancelDemoOrder } from './demoOrderService';
import './demoCustomer.css';
import { getDemoCustomerAddresses } from './demoCustomerAccountService';
import { getDemoReviewableOrderItem, submitDemoReview } from './demoReviewService';
import { simulateDemoCardPayment, getOrderDemoPayment } from './demoPaymentService';
import { validateDemoCoupon } from './demoCouponService';
import DemoCustomerHeader from './DemoCustomerHeader';
import CustomerFooter from '../components/CustomerFooter';
import DemoCustomerAccountNav from './DemoCustomerAccountNav';
import CustomerAccountLayout from '../components/CustomerAccountLayout';

const money = value => `$${Number(value || 0).toFixed(2)}`;
const formatDate = value => new Date(value).toLocaleString();

function DemoHeader() { return <DemoCustomerHeader />; }

export function DemoCheckout() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const buyNowProductId = Number(searchParams.get('buyNow')) || 0;
  const buyNowQuantity = Math.max(1, Math.min(99, Number(searchParams.get('quantity')) || 1));
  const buyNowVariantId = Number(searchParams.get('variantId')) || null;
  const { session, demoState, updateDemoState } = useDemo();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('CashOnDelivery');
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponMessage, setCouponMessage] = useState('');
  const addresses = getDemoCustomerAddresses(demoState, session.userId);
  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const selectedAddress = addresses.find(item => item.addressId === Number(selectedAddressId)) || addresses.find(item => item.isDefault) || addresses[0] || null;

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        if (buyNowProductId) {
          const product = await catalogService.getProductById(buyNowProductId);
          if (!product) throw new Error('This product is no longer available.');
          const variant = buyNowVariantId ? product.variants?.find(item => Number(item.variantId) === buyNowVariantId) : null;
          const availableStock = Number(variant?.stockQuantity ?? product.stockQuantity ?? 0);
          if (buyNowQuantity > availableStock) throw new Error('The requested quantity is no longer available.');
          if (Array.isArray(product.variants) && product.variants.length && !variant) throw new Error('Please choose an available product option again.');
          const basePrice = Number(variant?.price ?? product.price);
          const unitPrice = basePrice * (1 - Number(product.discountPercent || 0) / 100);
          const item = {
            cartId: variant ? `${product.productId}:${variant.variantId}` : product.productId,
            productId: product.productId, productName: product.productName, price: basePrice,
            discountPercent: Number(product.discountPercent || 0), imageUrl: product.imageUrl || null,
            quantity: buyNowQuantity, vendorName: product.businessName, vendorId: product.vendorId,
            stockQuantity: availableStock, variantId: variant?.variantId ?? null,
            variantName: variant?.variantName ?? null, variantOptions: variant?.options ?? null,
            itemTotal: Number((unitPrice * buyNowQuantity).toFixed(2))
          };
          if (active) setItems([item]);
        } else {
          const cart = await getCart();
          if (active) setItems(cart);
        }
      } catch (err) { if (active) setError(err.message || 'Unable to load your demo checkout.'); }
      finally { if (active) setLoading(false); }
    };
    load();
    return () => { active = false; };
  }, [buyNowProductId, buyNowQuantity, buyNowVariantId]);

  const couponValidation = appliedCoupon ? validateDemoCoupon(demoState, appliedCoupon, session.userId, items.reduce((sum, item) => sum + Number(item.itemTotal || 0), 0)) : null;
  const summary = useMemo(() => calculateDemoCartSummary(items, couponValidation?.valid ? couponValidation.discountAmount : 0), [items, couponValidation?.valid, couponValidation?.discountAmount]);
  const visibleCouponMessage = appliedCoupon && couponValidation && !couponValidation.valid ? couponValidation.message : couponMessage;

  const applyCoupon = () => {
    const result = validateDemoCoupon(demoState, couponInput, session.userId, summary.subtotal);
    setCouponMessage(result.message);
    setAppliedCoupon(result.valid ? result.code : null);
  };

  const placeOrder = () => {
    if (!selectedAddress) {
      setError('Please add a delivery address to your account before placing the order.');
      return;
    }
    setPlacing(true);
    setError('');
    try {
      let createdOrder;
      updateDemoState(currentState => {
        const result = buildDemoOrder(currentState, session, items, selectedAddress, paymentMethod, appliedCoupon || '');
        createdOrder = result.order;
        return result.nextState;
      });
      if (!buyNowProductId) clearCart();
      navigate(`/order-confirmation/${createdOrder.orderId}`);
    } catch (err) {
      setError(err.message || 'Unable to place this demo order.');
    } finally {
      setPlacing(false);
    }
  };

  if (loading) return <main className="demo-shop-page"><DemoHeader /><p className="demo-shop-loading">Loading checkout…</p></main>;
  if (!items.length && !error) return <Navigate to="/cart" replace />;

  return (
    <main className="demo-shop-page">
      <DemoHeader backLabel={buyNowProductId ? "Back to product" : "Back to cart"} backTo={buyNowProductId ? `/product/${buyNowProductId}` : "/cart"} />
      <section className="demo-shop-content">
        <p className="demo-shop-eyebrow">{buyNowProductId ? "BUY NOW · DEMO CHECKOUT" : "DEMO CHECKOUT"}</p>
        <h1>Complete your order</h1>
        <p className="demo-shop-muted">This is a simulated checkout. No real payment is collected and no order is sent to a server.</p>
        {error && <div className="demo-shop-error" role="alert">{error}</div>}
        <div className="demo-checkout-grid">
          <section className="demo-shop-card">
            <div className="demo-account-section-heading"><h2>Delivery address</h2><button className="demo-outline-button" type="button" onClick={() => navigate('/customer/addresses')}>Manage addresses</button></div>
            {addresses.length ? <div className="demo-checkout-address-list">{addresses.map(item => <label className={selectedAddress?.addressId === item.addressId ? 'selected' : ''} key={item.addressId}>
              <input type="radio" name="shippingAddress" checked={selectedAddress?.addressId === item.addressId} onChange={() => setSelectedAddressId(item.addressId)} />
              <span><strong>{item.label}{item.isDefault ? ' · Default' : ''}</strong><small>{item.recipientName} · {item.phone}</small><small>{item.addressLine1}{item.addressLine2 ? `, ${item.addressLine2}` : ''}, {item.city}, {item.state} {item.zipCode}, {item.country}</small></span>
            </label>)}</div> : <div className="demo-shop-feedback">You haven't saved a delivery address yet. <button className="demo-inline-link" type="button" onClick={() => navigate('/customer/addresses')}>Add an address</button> before checkout.</div>}
            <h2 className="demo-payment-heading">Coupon code</h2>
            <div className="demo-coupon-entry"><input aria-label="Coupon code" value={couponInput} onChange={event => setCouponInput(event.target.value)} placeholder="Enter coupon code" disabled={Boolean(appliedCoupon)} /><button className="demo-outline-button" type="button" onClick={applyCoupon} disabled={Boolean(appliedCoupon)}>Apply</button>{appliedCoupon && <button className="demo-inline-link" type="button" onClick={() => { setAppliedCoupon(null); setCouponMessage('Coupon removed.'); }}>Remove</button>}</div>
            {visibleCouponMessage && <p className={appliedCoupon && couponValidation?.valid ? 'demo-coupon-success' : 'demo-shop-muted'} role="status">{visibleCouponMessage}</p>}
            <h2 className="demo-payment-heading">Payment method</h2>
            <label className="demo-payment-choice"><input type="radio" checked={paymentMethod === 'CashOnDelivery'} onChange={() => setPaymentMethod('CashOnDelivery')} /> Cash on delivery</label>
            <label className="demo-payment-choice"><input type="radio" checked={paymentMethod === 'DemoCard'} onChange={() => setPaymentMethod('DemoCard')} /> Simulated card payment <span>(no card details or charge)</span></label>
            <button className="demo-primary-button" onClick={placeOrder} disabled={placing}>{placing ? 'Placing order…' : 'Place demo order'}</button>
          </section>
          <aside className="demo-shop-card demo-summary-card">
            <h2>Order summary</h2>
            {items.map(item => <div className="demo-summary-item" key={item.cartId || `${item.productId}-${item.variantId || 'default'}`}><span>{item.productName}{item.variantName ? ` — ${item.variantName}` : ''} × {item.quantity}</span><strong>{money(item.itemTotal)}</strong></div>)}
            <div className="demo-summary-line"><span>Subtotal</span><strong>{money(summary.subtotal)}</strong></div>
            {summary.discount > 0 && <div className="demo-summary-line demo-coupon-discount"><span>Coupon discount{appliedCoupon ? ` (${appliedCoupon})` : ''}</span><strong>−{money(summary.discount)}</strong></div>}
            <div className="demo-summary-line"><span>Shipping</span><strong>{money(summary.shipping)}</strong></div>
            <div className="demo-summary-line"><span>Tax (10%)</span><strong>{money(summary.tax)}</strong></div>
            <div className="demo-summary-line demo-summary-total"><span>Total</span><strong>{money(summary.total)}</strong></div>
          </aside>
        </div>
      </section>
      <CustomerFooter compact />
    </main>
  );
}

export function DemoOrderConfirmation() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { session, demoState, updateDemoState } = useDemo();
  const [paymentMessage, setPaymentMessage] = useState('');
  const order = demoState.orders.find(item => String(item.orderId) === String(id) && item.customerId === session.userId);
  if (!order) return <main className="demo-shop-page"><DemoHeader /><section className="demo-shop-content"><h1>Order not found</h1><button onClick={() => navigate('/order-history')}>View my orders</button></section></main>;
  const payment = getOrderDemoPayment(demoState, order.orderId, session.userId);
  const completePayment = outcome => {
    try { updateDemoState(currentState => simulateDemoCardPayment(currentState, order.orderId, session.userId, outcome)); setPaymentMessage(outcome === 'Success' ? 'Payment successful. Your order is now processing.' : 'Payment failed. Your order was cancelled and stock was restored.'); }
    catch (error) { setPaymentMessage(error.message); }
  };
  return (
    <main className="demo-shop-page"><DemoHeader />
      <section className="demo-shop-content demo-confirmation">
        <div className="demo-success-mark">✓</div>
        <p className="demo-shop-eyebrow">{order.paymentStatus === 'Failed' ? 'PAYMENT RESULT' : 'DEMO ORDER CONFIRMED'}</p>
        <h1>{order.paymentStatus === 'Failed' ? 'Payment failed; your order was cancelled.' : 'Your order has been placed!'}</h1>
        <p className="demo-shop-muted">This order exists only in this browser's demo data. No real payment or shipment was created.</p>
        <div className="demo-shop-card demo-confirmation-card">
          <div><span>Order number</span><strong>#{order.orderId}</strong></div>
          <div><span>Order date</span><strong>{formatDate(order.orderDate)}</strong></div>
          <div><span>Order status</span><strong>{order.orderStatus}</strong></div>
          <div><span>Payment method</span><strong>{order.paymentMethod === 'Demo Card (no charge)' ? 'Simulated card' : 'Cash on delivery'}</strong></div>
          <div><span>Payment status</span><strong>{payment?.status || order.paymentStatus}</strong></div>
          {order.couponCode && <div><span>Coupon discount · {order.couponCode}</span><strong>−{money(order.couponDiscount)}</strong></div>}
          <div><span>Total</span><strong>{money(order.totalAmount)}</strong></div>
        </div>
        {paymentMessage && <p className="demo-shop-feedback" role="status">{paymentMessage}</p>}
        {payment?.method === 'Demo Card (no charge)' && payment.status === 'Pending' && <section className="demo-shop-card demo-payment-simulation"><h2>Complete simulated payment</h2><p>This is a demonstration only. Choose an outcome to see how the order responds. No card details are requested and no money is charged.</p><div className="demo-shop-actions"><button className="demo-primary-button" onClick={() => completePayment('Success')}>Simulate successful payment</button><button className="demo-outline-button" onClick={() => completePayment('Failure')}>Simulate failed payment</button></div></section>}
        <div className="demo-shop-actions"><button className="demo-primary-button" onClick={() => navigate('/order-history')}>View my orders</button><button className="demo-outline-button" onClick={() => navigate('/products')}>Continue shopping</button></div>
      </section>
    </main>
  );
}

export function DemoOrderHistory() {
  const navigate = useNavigate();
  const { session, demoState } = useDemo();
  const [filter, setFilter] = useState('All');
  const orders = demoState.orders.filter(order => order.customerId === session.userId).sort((a,b) => new Date(b.orderDate) - new Date(a.orderDate));
  const filtered = filter === 'All' ? orders : orders.filter(order => order.orderStatus.toLowerCase() === filter.toLowerCase());
  return (
    <main className="demo-shop-page"><DemoHeader />
      <section className="demo-shop-content">
        <p className="demo-shop-eyebrow">CUSTOMER ACCOUNT</p><h1>My orders</h1>
        <div className="demo-account-layout"><DemoCustomerAccountNav active="orders" /><div className="demo-account-main">
        <p className="demo-order-results" role="status">Showing {filtered.length} of {orders.length} orders</p>
        <div className="demo-filter-row">{['All','Pending','Confirmed','Shipped','Delivered','Cancelled'].map(value => <button key={value} type="button" aria-pressed={filter === value} className={filter === value ? 'active' : ''} onClick={() => setFilter(value)}>{value}</button>)}</div>
        {filtered.length === 0 ? <div className="demo-shop-card demo-empty-state"><h2>No orders found</h2><p>Try another status filter or browse the sample products.</p><button className="demo-primary-button" onClick={() => navigate('/products')}>Browse products</button></div> :
          <div className="demo-order-list">{filtered.map(order => <article className="demo-shop-card demo-order-card" key={order.orderId}>
            <div className="demo-order-card-top"><div><span>ORDER</span><strong>#{order.orderId}</strong></div><span className={`demo-order-status status-${order.orderStatus.toLowerCase()}`}>{order.orderStatus}</span></div>
            <p>{formatDate(order.orderDate)} · {order.items.length} item(s)</p>
            <div className="demo-order-preview" aria-label="Items in this order">{order.items.slice(0, 3).map(item => item.imageUrl ? <img key={item.orderItemId} src={item.imageUrl} alt={item.productName} /> : null)}{order.items.length > 3 && <span>+{order.items.length - 3}</span>}</div>
            <div className="demo-order-card-bottom"><strong>{money(order.totalAmount)}</strong><button className="demo-outline-button" onClick={() => navigate(`/order-detail/${order.orderId}`)}>View details</button></div>
          </article>)}</div>}
        </div></div>
      </section>
      <CustomerFooter />
    </main>
  );
}

export function DemoOrderDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { session, demoState, updateDemoState } = useDemo();
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const [reviewingItemId, setReviewingItemId] = useState(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewFeedback, setReviewFeedback] = useState('');
  const [reviewFeedbackItemId, setReviewFeedbackItemId] = useState(null);
  const order = demoState.orders.find(item => String(item.orderId) === String(id) && item.customerId === session.userId);
  if (!order) return <main className="demo-shop-page"><DemoHeader /><section className="demo-shop-content"><h1>Order not found</h1><button className="demo-outline-button" onClick={() => navigate('/order-history')}>Back to orders</button></section><CustomerFooter /></main>;

  const handleCancel = () => {
    try {
      updateDemoState(currentState => cancelDemoOrder(currentState, id, session.userId));
      setError('');
    } catch (err) { setError(err.message); }
  };
  const handleDispute = () => {
    try {
      updateDemoState(currentState => addDemoDispute(currentState, id, session.userId, reason));
      setReason(''); setError('Your demo dispute has been submitted.');
    } catch (err) { setError(err.message); }
  };
  const handleReorder = async () => {
    try {
      for (const item of order.items) {
        const product = demoState.products.find(product => product.productId === item.productId && product.isActive);
        if (!product) continue;
        if (Array.isArray(product.variants) && product.variants.length) {
          if (item.variantId == null) {
            setError(`Please choose an option again for ${product.productName}.`);
            navigate(`/product/${product.productId}`);
            return;
          }
          const variant = product.variants.find(entry => Number(entry.variantId) === Number(item.variantId));
          if (variant && variant.stockQuantity > 0) await addToCart(product, Math.min(item.quantity, variant.stockQuantity), variant);
        } else if (product.stockQuantity > 0) {
          await addToCart(product, Math.min(item.quantity, product.stockQuantity));
        }
      }
      navigate('/cart');
    } catch (err) { setError(err.message || 'Unable to reorder these items.'); }
  };

  return (
    <main className="demo-shop-page"><DemoHeader backLabel="Back to orders" backTo="/order-history" />
      <section className="demo-shop-content">
        <CustomerAccountLayout>
        <p className="demo-shop-eyebrow">ORDER DETAILS</p><h1>Order #{order.orderId}</h1>
        <p className="demo-shop-muted demo-order-demo-note">This order is stored in this browser's Demo data. Updates are temporary and can be reset with Demo Controls.</p>
        <div className="demo-shop-card demo-detail-card">
          <div className="demo-detail-grid"><div><span>Status</span><strong>{order.orderStatus}</strong></div><div><span>Payment</span><strong>{order.paymentStatus}</strong></div><div><span>Payment method</span><strong>{order.paymentMethod || 'Cash on delivery'}</strong></div><div><span>Payment reference</span><strong>{getOrderDemoPayment(demoState, order.orderId, session.userId)?.paymentId ? `#${getOrderDemoPayment(demoState, order.orderId, session.userId).paymentId}` : 'Legacy order'}</strong></div><div><span>Placed</span><strong>{formatDate(order.orderDate)}</strong></div><div><span>Total</span><strong>{money(order.totalAmount)}</strong></div></div>
          <h2>Items</h2>
          {order.items.map(item => <div className="demo-summary-item" key={item.orderItemId}><span>{item.productName}{item.variantName ? ` — ${item.variantName}` : ''} × {item.quantity}</span><strong>{money(item.itemTotal)}</strong>{getDemoReviewableOrderItem(demoState, session.userId, item.productId, item.orderItemId) && <button type="button" className="demo-inline-link" onClick={() => { setReviewingItemId(reviewingItemId === item.orderItemId ? null : item.orderItemId); setReviewFeedback(''); setReviewFeedbackItemId(item.orderItemId); }}>Write a review</button>}{reviewingItemId === item.orderItemId && <form className="demo-inline-review" onSubmit={event => { event.preventDefault(); try { updateDemoState(currentState => submitDemoReview(currentState, session, item.productId, item.orderItemId, reviewRating, reviewComment)); setReviewingItemId(null); setReviewComment(''); setReviewRating(5); setReviewFeedbackItemId(item.orderItemId); setReviewFeedback('Your review has been submitted for moderation.'); } catch (reviewError) { setReviewFeedbackItemId(item.orderItemId); setReviewFeedback(reviewError.message); } }}><fieldset className="demo-inline-review-stars"><legend>Rating</legend>{[1, 2, 3, 4, 5].map(value => <button key={value} type="button" aria-label={`Rate ${value} out of 5 stars`} aria-pressed={reviewRating === value} onClick={() => setReviewRating(value)}>{value <= reviewRating ? '★' : '☆'}</button>)}</fieldset><label>Comment <textarea value={reviewComment} onChange={event => setReviewComment(event.target.value)} maxLength={1000} rows={3} placeholder="Share your experience" /></label><div className="demo-shop-actions"><button type="submit" className="demo-primary-button">Submit review</button><button type="button" className="demo-outline-button" onClick={() => { setReviewingItemId(null); setReviewFeedback(''); }}>Cancel</button></div></form>}{reviewFeedback && reviewFeedbackItemId === item.orderItemId && <p className="demo-shop-feedback" role="status">{reviewFeedback}</p>}</div>)}
          <h2>Shipping address</h2><p><strong>{order.shippingAddressSnapshot?.recipientName || order.recipientName || order.customerName}</strong>{order.recipientPhone ? ` · ${order.recipientPhone}` : ''}</p><p>{order.shippingAddress || [order.addressLine1, order.addressLine2, order.city, order.state, order.zipCode, order.country].filter(Boolean).join(', ')}</p>
          <h2>Summary</h2><div className="demo-summary-line"><span>Subtotal</span><strong>{money(order.originalSubtotal ?? order.subtotal)}</strong></div>{order.couponDiscount > 0 && <div className="demo-summary-line demo-coupon-discount"><span>Coupon discount · {order.couponCode}</span><strong>−{money(order.couponDiscount)}</strong></div>}<div className="demo-summary-line"><span>Shipping</span><strong>{money(order.shipping)}</strong></div><div className="demo-summary-line demo-summary-tax"><span>Tax</span><strong>{money(order.tax)}</strong></div><div className="demo-summary-line demo-summary-total"><span>Total</span><strong>{money(order.totalAmount)}</strong></div>
        </div>
        {error && <p className="demo-shop-feedback" role="status">{error}</p>}
        <div className="demo-shop-actions">
          <button className="demo-outline-button" onClick={() => navigate(`/order-tracking/${order.orderId}`)}>Track order</button>
          {['Pending','Confirmed'].includes(order.orderStatus) && <button className="demo-outline-button" onClick={handleCancel}>Cancel order</button>}
          <button className="demo-primary-button" onClick={handleReorder}>Reorder available items</button>
        </div>
        <section className="demo-shop-card demo-dispute-card"><h2>Need help with this order?</h2><textarea value={reason} onChange={event => setReason(event.target.value)} placeholder="Describe the issue with your order" rows="3" /><button className="demo-outline-button" onClick={handleDispute}>Submit demo dispute</button></section>
        </CustomerAccountLayout>
      </section>
      <CustomerFooter />
    </main>
  );
}

export function DemoOrderTracking() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { session, demoState } = useDemo();
  const order = demoState.orders.find(item => String(item.orderId) === String(id) && item.customerId === session.userId);
  if (!order) return <main className="demo-shop-page"><DemoHeader /><section className="demo-shop-content"><h1>Order not found</h1><button onClick={() => navigate('/order-history')}>Back to orders</button></section></main>;
  const steps = ['Pending','Confirmed','Shipped','Delivered'];
  const current = steps.indexOf(order.orderStatus);
  return <main className="demo-shop-page"><DemoHeader backLabel="Back to order" backTo={`/order-detail/${order.orderId}`} /><section className="demo-shop-content">
    <p className="demo-shop-eyebrow">ORDER TRACKING</p><h1>Order #{order.orderId}</h1><div className="demo-shop-card demo-tracking-card">
      <div className="demo-tracking-steps">{steps.map((step,index)=><div key={step} className={index <= current ? 'completed' : ''}><span>{index < current ? '✓' : index + 1}</span><strong>{step}</strong></div>)}</div>
      <p>Current status: <strong>{order.orderStatus}</strong></p><p>Order date: {formatDate(order.orderDate)}</p><p>Shipping to: {order.shippingAddress || 'Address not recorded'}</p>
      <p className="demo-shop-muted">Tracking is simulated for this portfolio demo.</p>
    </div>
    <button className="demo-primary-button" onClick={() => navigate(`/order-detail/${order.orderId}`)}>View order details</button>
  </section></main>;
}
