import React, { useMemo, useState } from 'react';
import styles from './VendorOrdersView.module.css';

const money = value => `$${Number(value || 0).toFixed(2)}`;
const dateLabel = value => value ? new Date(value).toLocaleDateString() : '—';

export default function VendorOrdersView({
  orders = [], loading, error, filter, statusOptions, onFilterChange,
  onRetry, onUpdateStatus, updatingStatus, onViewDetails, selectedOrder,
  loadingDetails, onCloseDetails
}) {
  const [confirmingItem, setConfirmingItem] = useState(null);
  const filteredOrders = useMemo(() => filter === 'All'
    ? orders
    : orders.filter(order => (order.items || []).some(item =>
        String(item.itemStatus || order.orderStatus).toLowerCase() === filter.toLowerCase()
      )), [orders, filter]);

  const changeStatus = (item, value) => {
    if (window.confirm(`Change item status to ${value}?`)) onUpdateStatus(item.orderItemId, value);
  };

  return (
    <main className={styles.page}>
      <header className={styles.heading}>
        <div><span className={styles.eyebrow}>FULFILMENT</span><h1>Customer orders</h1>
          <p>Review orders containing products from your store and update each item's fulfilment status.</p></div>
      </header>
      <nav className={styles.filters} aria-label="Filter orders">
        {['All', ...statusOptions].map(status => <button type="button" key={status}
          className={filter === status ? styles.active : ''} aria-pressed={filter === status}
          onClick={() => onFilterChange(status)}>{status === 'All' ? 'All orders' : status}</button>)}
      </nav>
      {error && <div className={styles.error} role="alert"><span>{error}</span><button type="button" onClick={onRetry}>Retry</button></div>}
      {loading ? <div className={styles.state} role="status">Loading orders…</div>
        : filteredOrders.length === 0 ? <div className={styles.empty}><span aria-hidden="true">📦</span><h2>No matching orders</h2><p>Orders containing your products will appear here.</p></div>
        : <section className={styles.list} aria-label="Customer orders">
          {filteredOrders.map(order => <article className={styles.card} key={order.orderId}>
            <div className={styles.cardHeader}>
              <div><span className={styles.orderNumber}>ORDER #{order.orderId}</span><strong>{order.customerName || 'Customer'}</strong><small>{dateLabel(order.orderDate)}{order.customerEmail ? ` · ${order.customerEmail}` : ''}</small></div>
              <div className={styles.orderMeta}><span className={styles.status}>{order.orderStatus || 'Pending'}</span>
                {order.paymentStatus && <small>Payment: {order.paymentStatus}</small>}
                <strong>{money(order.vendorSubtotal)}</strong><small>Your store's items</small></div>
            </div>
            <div className={styles.items}>
              {(order.items || []).map(item => <div className={styles.item} key={item.orderItemId}>
                <div><strong>{item.productName || 'Product'}</strong><small>{item.quantity} × {money(item.unitPrice)}</small></div>
                <div className={styles.itemActions}><strong>{money(item.totalPrice)}</strong>
                  <select aria-label={`Status for ${item.productName || 'order item'}`} value={item.itemStatus || 'Pending'}
                    disabled={updatingStatus} onChange={event => changeStatus(item, event.target.value)}>
                    {statusOptions.map(option => <option key={option} value={option}>{option}</option>)}
                  </select>
                </div>
              </div>)}
            </div>
            {onViewDetails && <footer className={styles.cardFooter}><button type="button" onClick={() => onViewDetails(order)}>View order details</button></footer>}
          </article>)}
        </section>}
      {selectedOrder && <div className={styles.modalBackdrop} role="presentation" onClick={onCloseDetails}>
        <section className={styles.modal} role="dialog" aria-modal="true" aria-labelledby="vendor-order-detail-title" onClick={event => event.stopPropagation()}>
          <header><h2 id="vendor-order-detail-title">Order details #{selectedOrder.orderId}</h2><button type="button" onClick={onCloseDetails} aria-label="Close details">×</button></header>
          {loadingDetails ? <div className={styles.state}>Loading order details…</div> : <>
            <h3>Customer information</h3><p>{selectedOrder.customerName || 'Customer'}</p>
            {selectedOrder.customerEmail && <p>{selectedOrder.customerEmail}</p>}
            {selectedOrder.customerPhone && <p>{selectedOrder.customerPhone}</p>}
            {(selectedOrder.addressLine1 || selectedOrder.address) && <><h3>Shipping address</h3>
              <p>{selectedOrder.addressLine1 || selectedOrder.address?.addressLine1}</p>
              {(selectedOrder.addressLine2 || selectedOrder.address?.addressLine2) && <p>{selectedOrder.addressLine2 || selectedOrder.address?.addressLine2}</p>}
              <p>{[selectedOrder.city || selectedOrder.address?.city, selectedOrder.state || selectedOrder.address?.state, selectedOrder.zipCode || selectedOrder.address?.zipCode].filter(Boolean).join(', ')}</p>
              <p>{selectedOrder.country || selectedOrder.address?.country}</p></>}
            <h3>Your store's items</h3>
            {(selectedOrder.items || []).map(item => <p key={item.orderItemId}>{item.productName} · {item.quantity} × {money(item.unitPrice)} · {item.itemStatus}</p>)}
            <h3>Order summary</h3><p>Order subtotal: {money(selectedOrder.subTotal)}</p><p>Shipping: {money(selectedOrder.shippingCost)}</p><p>Tax: {money(selectedOrder.taxAmount)}</p>
          </>}
        </section>
      </div>}
    </main>
  );
}
