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
import CustomerAccountLayout from '../components/CustomerAccountLayout';
import CustomerPageLayout from '../components/CustomerPageLayout';

const money = value => `$${Number(value || 0).toFixed(2)}`;
const formatDate = value => new Date(value).toLocaleString();

function DemoHeader() { return <DemoCustomerHeader />; }

export { default as DemoCheckout } from '../features/cart-checkout/adapters/demo/DemoCheckout';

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

export { DemoOrderHistory } from '../features/orders/adapters/demo/DemoOrderHistory';
export { DemoOrderDetail } from '../features/orders/adapters/demo/DemoOrderDetail';
