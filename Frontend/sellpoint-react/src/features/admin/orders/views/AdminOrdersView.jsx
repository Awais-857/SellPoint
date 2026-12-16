import React, { useMemo, useState } from 'react';
import { Eye, RefreshCw, AlertTriangle } from 'lucide-react';
import { Alert, Button, Dialog, EmptyState, PageHeading } from '../../../../components/common/ui';
import StatusBadge from '../../../../components/common/StatusBadge';
import styles from './AdminOrdersView.module.css';

export const ORDER_FILTERS = ['All', 'Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];
const money = value => `$${Number(value || 0).toFixed(2)}`;
const dateLabel = value => value ? new Date(value).toLocaleDateString() : 'Date unavailable';
const displayStatus = status => status === 'Processing' ? 'Confirmed' : status || 'Unknown';

export default function AdminOrdersView({
  orders = [], filter = 'All', loading = false, error = '', message = '',
  detail = null, detailLoading = false, detailError = '', actionLoading = false, canManageStatus = false,
  onFilterChange, onRetry, onViewOrder, onCloseDetail, onUpdateStatus
}) {
  const [nextStatus, setNextStatus] = useState('');
  const [actionError, setActionError] = useState('');
  const visibleOrders = useMemo(() => orders.filter(order =>
    filter === 'All' || displayStatus(order.orderStatus) === filter
  ), [orders, filter]);

  const openDetail = order => {
    setNextStatus(order.orderStatus === 'Processing' ? 'Processing' : order.orderStatus);
    setActionError('');
    onViewOrder?.(order.orderId);
  };

  const saveStatus = async () => {
    if (!detail || !nextStatus) return;
    setActionError('');
    try {
      await onUpdateStatus?.(detail.orderId, nextStatus);
    } catch (err) {
      setActionError(err.message || 'The order status could not be updated.');
    }
  };

  return <main className={styles.page}>
    <PageHeading eyebrow="MARKETPLACE FULFILMENT" title="Order management" description="Monitor marketplace orders, review their details and manage order progress where supported." />
    <section className={styles.panel} aria-label="Order status filters">
      <div className={styles.filterHeader}>
        <div><h2>Orders</h2><p>Filter orders by their current status.</p></div>
        <span>{visibleOrders.length} shown</span>
      </div>
      <div className={styles.filters}>
        {ORDER_FILTERS.map(status => <button key={status} type="button" className={filter === status ? styles.activeFilter : ''} aria-pressed={filter === status} onClick={() => onFilterChange?.(status)}>{status}</button>)}
      </div>
    </section>

    {message && <Alert tone="success" role="status">{message}</Alert>}
    {error && <Alert tone="danger" role="alert">{error} <Button size="sm" variant="secondary" onClick={onRetry}><RefreshCw size={14}/> Try again</Button></Alert>}

    {loading ? <div className={styles.state} role="status">Loading orders…</div> :
      visibleOrders.length === 0 ? <EmptyState title={filter === 'All' ? 'No orders found' : `No ${filter.toLowerCase()} orders`} description="Orders matching this view will appear here when available." /> :
      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead><tr><th>Order</th><th>Customer</th><th>Date</th><th>Items</th><th>Total</th><th>Status</th><th>Payment</th><th>Dispute</th><th>Action</th></tr></thead>
          <tbody>{visibleOrders.map(order => <tr key={order.orderId}>
            <td><strong>#{order.orderId}</strong></td>
            <td>{order.customerName || 'Customer'}</td>
            <td>{dateLabel(order.orderDate)}</td>
            <td>{order.itemCount ?? order.items?.length ?? 0}</td>
            <td>{money(order.totalAmount)}</td>
            <td><StatusBadge status={displayStatus(order.orderStatus)} /></td>
            <td>{order.paymentStatus ? <StatusBadge status={order.paymentStatus} /> : '—'}</td>
            <td>{order.hasDispute ? <span className={styles.dispute}><AlertTriangle size={14}/> Yes</span> : 'No'}</td>
            <td><Button size="sm" variant="secondary" onClick={() => openDetail(order)}><Eye size={14}/> View</Button></td>
          </tr>)}</tbody>
        </table>
      </div>}

    {detailError && <Alert tone="danger" role="alert">{detailError}</Alert>}
    {detail && <Dialog eyebrow="ORDER DETAILS" title={`Order #${detail.orderId}`} onClose={onCloseDetail} closeDisabled={actionLoading} className={styles.dialog}>
      <div className={styles.detailBody}>
        <section><h3>Customer</h3><p>{detail.customerName || (detail.customerId ? `Customer #${detail.customerId}` : 'Customer')}</p>{detail.customerEmail && <p>{detail.customerEmail}</p>}{detail.customerPhone && <p>{detail.customerPhone}</p>}</section>
        <section><h3>Order information</h3><dl>
          <div><dt>Order date</dt><dd>{dateLabel(detail.orderDate)}</dd></div>
          <div><dt>Order status</dt><dd><StatusBadge status={displayStatus(detail.orderStatus)} /></dd></div>
          <div><dt>Payment status</dt><dd>{detail.paymentStatus ? <StatusBadge status={detail.paymentStatus} /> : '—'}</dd></div>
          {detail.paymentMethod && <div><dt>Payment method</dt><dd>{detail.paymentMethod}</dd></div>}
        </dl></section>
        {(detail.addressLine1 || detail.city || detail.country) && <section><h3>Shipping address</h3><p>{[detail.addressLine1, detail.addressLine2, detail.city, detail.state, detail.zipCode, detail.country].filter(Boolean).join(', ')}</p></section>}
        <section><h3>Items ({detail.items?.length || 0})</h3>
          {detail.items?.length ? <div className={styles.itemsWrap}><table className={styles.itemsTable}><thead><tr><th>Product</th><th>Vendor</th><th>Qty</th><th>Unit price</th><th>Total</th><th>Status</th></tr></thead><tbody>{detail.items.map(item => <tr key={item.orderItemId}><td>{item.productName}</td><td>{item.vendorName || '—'}</td><td>{item.quantity}</td><td>{money(item.unitPrice)}</td><td>{money(item.totalPrice ?? item.itemTotal)}</td><td><StatusBadge status={displayStatus(item.itemStatus)} /></td></tr>)}</tbody></table></div> : <p>No item details available.</p>}
        </section>
        <section className={styles.summary}><h3>Payment summary</h3><dl>
          <div><dt>Subtotal</dt><dd>{money(detail.subTotal)}</dd></div>
          <div><dt>Shipping</dt><dd>{money(detail.shippingCost)}</dd></div>
          <div><dt>Tax</dt><dd>{money(detail.taxAmount)}</dd></div>
          {Number(detail.discountAmount) > 0 && <div><dt>Discount</dt><dd>−{money(detail.discountAmount)}</dd></div>}
          <div className={styles.total}><dt>Order total</dt><dd>{money(detail.totalAmount)}</dd></div>
        </dl></section>
        {canManageStatus && <section className={styles.statusEditor}><label htmlFor="admin-order-status">Update order status</label><select id="admin-order-status" value={nextStatus} onChange={event => { setNextStatus(event.target.value); setActionError(''); }} disabled={actionLoading}>
          {['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'].map(status => <option key={status} value={status}>{displayStatus(status)}</option>)}
        </select>{actionError && <Alert tone="danger" role="alert">{actionError}</Alert>}<Button onClick={saveStatus} disabled={actionLoading || nextStatus === detail.orderStatus}>{actionLoading ? 'Saving…' : 'Save status'}</Button></section>}
      </div>
    </Dialog>}
    {detailLoading && !detail && <Dialog title="Loading order details…" onClose={() => {}} closeDisabled className={styles.dialog}><div className={styles.state}>Loading order details…</div></Dialog>}
  </main>;
}
