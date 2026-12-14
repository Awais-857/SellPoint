import React, { useState } from 'react';
import { CreditCard, CheckCircle2, CircleX, RotateCcw } from 'lucide-react';
import { useDemo } from '../../../../../demo/DemoProvider';
import { recordDemoCashCollection } from '../../../../../demo/demoPaymentService';
import DemoAdminPage from '../../../components/DemoAdminPage';
import { Card } from '../../../../../components/common/ui';

const money = value => `$${Number(value || 0).toFixed(2)}`;
const dateLabel = value => value ? new Date(value).toLocaleDateString() : '—';

function StatCards({ items }) {
  return <div className="demo-admin-stats demo-dashboard-stat-grid">{items.map(([label,value,detail,Icon]) => <Card className="demo-dashboard-stat demo-admin-stat-with-icon" key={label}><span className="demo-admin-stat-icon" aria-hidden="true"><Icon size={19} /></span><div className="demo-admin-stat-content"><span>{label}</span><strong>{value}</strong><small>{detail}</small></div></Card>)}</div>;
}

export default function DemoAdminPayments() {
  const { demoState, updateDemoState } = useDemo();
  const [message, setMessage] = useState('');
  const [filter, setFilter] = useState('All');
  const collectCash = orderId => {
    try { updateDemoState(currentState => recordDemoCashCollection(currentState, orderId)); setMessage(`Cash collection recorded for order #${orderId}.`); }
    catch (error) { setMessage(error.message); }
  };
  const payments = (demoState.payments || []).slice().sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt));
  const totalOrderVolume = payments.reduce((sum,item) => sum + Number(item.amount || 0), 0);
  const totalRefunded = payments.reduce((sum,item) => sum + Number(item.refundedAmount || 0), 0);
  const captured = payments.filter(item => ['Paid','Partially Refunded','Refunded'].includes(item.status)).length;
  const failed = payments.filter(item => item.status === 'Failed').length;
  const paymentFilters = ['All', 'Pending', 'Paid', 'Partially Refunded', 'Refunded', 'Failed'];
  const visiblePayments = payments.filter(item => filter === 'All' || item.status === filter);
  return <DemoAdminPage active="payments" eyebrow="PAYMENT OPERATIONS" title="Payments & refunds" description="Review order-linked payment records and simulated refunds. No payment gateway or real money transfers are connected.">
    <StatCards items={[
      ['Payment records', payments.length, 'One record per order', CreditCard],
      ['Captured payments', captured, 'Successful demo payments', CheckCircle2],
      ['Failed payments', failed, 'Simulated failures', CircleX],
      ['Refunds recorded', money(totalRefunded), `Of ${money(totalOrderVolume)} in order payments`, RotateCcw]
    ]}/>
    {message && <p className="demo-admin-message" role="status">{message}</p>}
    <section className="demo-admin-filter-panel" aria-label="Payment status filters">
      <div className="demo-admin-filter-heading"><div><h2>Payment records</h2><p>Filter order-linked records by their current payment status.</p></div><span>{visiblePayments.length} shown</span></div>
      <div className="demo-admin-filter">{paymentFilters.map(value => <button key={value} type="button" className={filter === value ? 'active' : ''} aria-pressed={filter === value} onClick={() => setFilter(value)}>{value} <span>({value === 'All' ? payments.length : payments.filter(item => item.status === value).length})</span></button>)}</div>
    </section>
    {visiblePayments.length ? <div className="demo-admin-table-wrap"><table className="demo-admin-table"><thead><tr><th>Payment</th><th>Order</th><th>Customer</th><th>Method</th><th>Amount</th><th>Refunded</th><th>Status</th><th>Date</th><th>Action</th></tr></thead><tbody>
      {visiblePayments.map(payment => {
        const order = demoState.orders.find(item => Number(item.orderId) === Number(payment.orderId));
        return <tr key={payment.paymentId}>
          <td><strong>#{payment.paymentId}</strong></td><td>#{payment.orderId}</td><td>{order?.customerName || `Customer #${payment.customerId}`}</td>
          <td>{payment.method === 'Demo Card (no charge)' ? 'Simulated card' : 'Cash on delivery'}</td>
          <td>{money(payment.amount)}</td><td>{money(payment.refundedAmount)}</td>
          <td><span className={`demo-admin-pill ${payment.status === 'Paid' ? 'approved' : payment.status === 'Failed' ? 'rejected' : payment.status === 'Refunded' ? 'refunded' : payment.status === 'Partially Refunded' ? 'partially-refunded' : 'pending'}`}>{payment.status}</span></td>
          <td>{dateLabel(payment.createdAt)}</td>
          <td>{['CashOnDelivery', 'Cash on delivery'].includes(payment.method) && payment.status === 'Pending' && order?.orderStatus === 'Delivered'
            ? <button className="demo-admin-primary" onClick={() => collectCash(order.orderId)}>Mark collected</button>
            : ['CashOnDelivery', 'Cash on delivery'].includes(payment.method) && payment.status === 'Pending' ? 'After delivery' : '—'}</td>
        </tr>;
      })}
    </tbody></table></div> : <p className="demo-admin-empty">No payments match this status.</p>}
    <section className="demo-admin-report-card demo-payment-refund-history"><h2>Refund history</h2>
      {payments.some(payment => (payment.refunds || []).length) ? <div className="demo-admin-table-wrap"><table className="demo-admin-table"><thead><tr><th>Refund reference</th><th>Payment</th><th>Order</th><th>Amount</th><th>Status</th><th>Date</th></tr></thead><tbody>
        {payments.flatMap(payment => (payment.refunds || []).map(refund => <tr key={refund.refundId}><td><strong>{refund.reference}</strong></td><td>#{payment.paymentId}</td><td>#{payment.orderId}</td><td>{money(refund.amount)}</td><td><span className={`demo-admin-pill ${refund.status === 'Completed' ? 'refunded' : 'pending'}`}>{refund.status}</span></td><td>{dateLabel(refund.createdAt)}</td></tr>))}
      </tbody></table></div> : <p>No simulated refunds have been recorded yet.</p>}
    </section>
    <p className="demo-shop-muted">Cash-on-delivery records remain Pending until an administrator records the simulated collection here. This demo does not connect to a courier, bank, card processor or payment gateway.</p>
  </DemoAdminPage>;
}

