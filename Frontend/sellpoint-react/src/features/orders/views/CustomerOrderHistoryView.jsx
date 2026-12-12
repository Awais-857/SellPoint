import React from 'react';
import { Package } from 'lucide-react';
import styles from './CustomerOrderHistoryView.module.css';

const FILTERS = ['all', 'pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];
const normalize = value => String(value || '').toLowerCase();

export default function CustomerOrderHistoryView({
  orders = [], filterStatus = 'all', onFilterChange, onViewOrder,
  onTrackOrder, onReorder, onCancelOrder, loading = false, error = '',
  onRetry, onShop, emptyMessage
}) {
  const filtered = filterStatus === 'all' ? orders : orders.filter(order => normalize(order.orderStatus) === filterStatus);
  if (loading) return <div className={styles.state} role="status" aria-live="polite"><span className={styles.spinner} aria-hidden="true" />Loading your orders…</div>;
  return <section className={styles.page}>
    <header className={styles.heading}><p className={styles.eyebrow}>CUSTOMER ACCOUNT</p><h1>My orders</h1><p>Review your purchases, check their status, or open an order for more information.</p></header>
    <p className={styles.results} role="status">Showing {filtered.length} of {orders.length} orders</p>
    <div className={styles.filters} aria-label="Filter orders">{FILTERS.map(value => <button key={value} type="button" aria-pressed={filterStatus === value} className={filterStatus === value ? styles.active : ''} onClick={() => onFilterChange(value)}>{value === 'all' ? 'All Orders' : value[0].toUpperCase() + value.slice(1)}</button>)}</div>
    {error && <div className={styles.error} role="alert"><p>{error}</p><button type="button" onClick={onRetry}>Try again</button></div>}
    {!error && filtered.length === 0 ? <div className={styles.empty}><Package size={42} aria-hidden="true"/><h2>No orders found</h2><p>{emptyMessage || (filterStatus === 'all' ? "You haven't placed any orders yet." : 'There are no orders with this status.')}</p><button type="button" onClick={onShop}>Start shopping</button></div> :
      <div className={styles.list}>{filtered.map(order => {
        const status = normalize(order.orderStatus);
        const canCancel = ['pending','confirmed'].includes(status);
        const canTrack = !['cancelled','delivered'].includes(status);
        const canReorder = status === 'delivered';
        const items = order.items || [];
        const itemCount = order.itemCount ?? items.reduce((sum,item) => sum + Number(item.quantity || 1),0);
        return <article className={styles.card} key={order.orderId}>
          <div className={styles.cardHeader}><div><span className={styles.label}>ORDER</span><strong>#{order.orderId}</strong><time>{new Date(order.orderDate).toLocaleDateString()}</time></div><div className={styles.badges}><span className={styles[`status_${status}`]}>{order.orderStatus}</span>{order.paymentStatus && <span className={styles.payment}>{order.paymentStatus}</span>}</div></div>
          <div className={styles.preview}><span>{itemCount} item{itemCount === 1 ? '' : 's'}</span><div className={styles.thumbnails} aria-label="Items in this order">{items.slice(0,3).map((item,index) => <div className={styles.thumb} key={item.orderItemId ?? item.productId ?? index}>{item.imageUrl ? <img src={item.imageUrl} alt={item.productName || 'Order item'}/> : <span>No image</span>}</div>)}{items.length > 3 && <span className={styles.more}>+{items.length-3}</span>}</div></div>
          <footer className={styles.footer}><strong className={styles.total}>Total: ${Number(order.totalAmount || 0).toFixed(2)}</strong><div className={styles.actions}>
            <button type="button" onClick={() => onViewOrder(order.orderId)}>View details</button>
            {canTrack && <button type="button" onClick={() => onTrackOrder(order.orderId)}>Track order</button>}
            {canReorder && <button type="button" onClick={() => onReorder(order.orderId)}>Reorder</button>}
            {canCancel && <button type="button" className={styles.cancel} onClick={() => onCancelOrder(order.orderId)}>Cancel order</button>}
          </div></footer>
        </article>;
      })}</div>}
  </section>;
}
