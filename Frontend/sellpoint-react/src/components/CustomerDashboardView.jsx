import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Box, CheckCircle2, Clock3, ShoppingBag, UserRound } from 'lucide-react';
import styles from './CustomerDashboardView.module.css';

const money = value => `$${Number(value || 0).toFixed(2)}`;
const dateLabel = value => {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleDateString();
};

const statusClass = status => {
  const normalized = String(status || '').toLowerCase();
  if (normalized === 'delivered') return styles.delivered;
  if (normalized === 'shipped') return styles.shipped;
  if (normalized === 'cancelled') return styles.cancelled;
  if (normalized === 'pending') return styles.pending;
  if (normalized === 'confirmed') return styles.confirmed;
  return styles.defaultStatus;
};

export default function CustomerDashboardView({
  displayName,
  email,
  stats,
  recentOrders,
  loading = false,
  error = '',
  onRetry,
  header,
  footer
}) {
  return (
    <div className={styles.page}>
      {header}
      <main className={styles.main}>
        <section className={styles.welcome}>
          <div>
            <p className={styles.eyebrow}>CUSTOMER ACCOUNT</p>
            <h1>Welcome back, {displayName || 'Customer'}!</h1>
            <p className={styles.subtitle}>Your shopping activity and account shortcuts, all in one place.</p>
            {email && <p className={styles.email}>{email}</p>}
          </div>
          <Link className={styles.shopButton} to="/products"><ShoppingBag size={17} /> Continue shopping</Link>
        </section>

        {loading ? (
          <div className={styles.message} role="status">Loading your dashboard…</div>
        ) : error ? (
          <div className={styles.error} role="alert">
            <p>{error}</p>
            <button type="button" onClick={onRetry}>Try again</button>
          </div>
        ) : (
          <>
            <section className={styles.stats} aria-label="Order summary">
              <article className={styles.statCard}>
                <span className={styles.statIcon}><Box size={19} /></span>
                <div><p>Total orders</p><strong>{stats.totalOrders}</strong></div>
              </article>
              <article className={styles.statCard}>
                <span className={styles.statIcon}><Clock3 size={19} /></span>
                <div><p>Pending orders</p><strong>{stats.pendingOrders}</strong></div>
              </article>
              <article className={styles.statCard}>
                <span className={styles.statIcon}><CheckCircle2 size={19} /></span>
                <div><p>Delivered orders</p><strong>{stats.deliveredOrders}</strong></div>
              </article>
              <article className={styles.statCard}>
                <span className={styles.statIcon}><ShoppingBag size={19} /></span>
                <div><p>Total spent</p><strong>{money(stats.totalSpent)}</strong></div>
              </article>
            </section>

            <section className={styles.contentGrid}>
              <div className={styles.panel}>
                <div className={styles.panelHeading}>
                  <div><h2>Recent orders</h2><p>Your latest purchases</p></div>
                  <Link to="/order-history">View all <ArrowRight size={15} /></Link>
                </div>
                {recentOrders.length ? (
                  <div className={styles.tableWrap}>
                    <table className={styles.ordersTable}>
                      <thead><tr><th>Order</th><th>Date</th><th>Status</th><th>Total</th><th /></tr></thead>
                      <tbody>
                        {recentOrders.map(order => (
                          <tr key={order.orderId}>
                            <td className={styles.orderNumber}>#{order.orderId}</td>
                            <td>{dateLabel(order.orderDate)}</td>
                            <td><span className={`${styles.status} ${statusClass(order.orderStatus)}`}>{order.orderStatus || 'Unknown'}</span></td>
                            <td>{money(order.totalAmount)}</td>
                            <td><Link className={styles.viewLink} to={`/order-detail/${order.orderId}`}>Details</Link></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className={styles.empty}>
                    <span><ShoppingBag size={25} /></span>
                    <h3>No orders yet</h3>
                    <p>Your orders will appear here after you make a purchase.</p>
                    <Link to="/products">Explore products</Link>
                  </div>
                )}
              </div>

              <aside className={styles.panel}>
                <div className={styles.panelHeading}><div><h2>Quick links</h2><p>Manage your account</p></div></div>
                <nav className={styles.quickLinks} aria-label="Customer account shortcuts">
                  <Link to="/order-history"><span><Box size={18} /></span><span><strong>My orders</strong><small>Track and review purchases</small></span><ArrowRight size={16} /></Link>
                  <Link to="/wishlist"><span><CheckCircle2 size={18} /></span><span><strong>My wishlist</strong><small>Products you have saved</small></span><ArrowRight size={16} /></Link>
                  <Link to="/cart"><span><ShoppingBag size={18} /></span><span><strong>Shopping cart</strong><small>Review items before checkout</small></span><ArrowRight size={16} /></Link>
                  <Link to={window.location.pathname === '/customer-dashboard' && window.location.search.includes('demo') ? '/customer/profile' : '/customer/profile'}><span><UserRound size={18} /></span><span><strong>My profile</strong><small>Update your personal details</small></span><ArrowRight size={16} /></Link>
                </nav>
              </aside>
            </section>
          </>
        )}
      </main>
      {footer}
    </div>
  );
}
