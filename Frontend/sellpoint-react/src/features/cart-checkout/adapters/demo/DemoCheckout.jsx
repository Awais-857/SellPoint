import React, { useEffect, useMemo, useState } from 'react';
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { demoCatalogService } from '../../../../services/demoCatalogService';
import { useDemo } from '../../../../demo/DemoProvider';
import { clearCart, getCart } from '../../../../services/demoCartService';
import { buildDemoOrder, calculateDemoCartSummary } from '../../../../demo/demoOrderService';
import { getDemoCustomerAddresses } from '../../../../demo/demoCustomerAccountService';
import { validateDemoCoupon } from '../../../../demo/demoCouponService';
import DemoCustomerHeader from '../../../../demo/DemoCustomerHeader';
import CustomerFooter from '../../../../components/CustomerFooter';
import '../../../../demo/demoCustomer.css';
const money = value => `${Number(value || 0).toFixed(2)}`;

function DemoHeader() {
  return <DemoCustomerHeader />;
}

function DemoCheckout() {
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
          const product = await demoCatalogService.getProductById(buyNowProductId);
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

export default DemoCheckout;
