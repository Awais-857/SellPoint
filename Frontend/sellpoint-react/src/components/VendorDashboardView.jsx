import React from 'react';
import { Link } from 'react-router-dom';
import { ChartLine, ClipboardList, Package, ArrowUpRight, Store } from 'lucide-react';
import styles from './VendorDashboardView.module.css';

const money = value => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(value || 0));

const statusTone = status => {
  const value = String(status || '').toLowerCase();
  if (value === 'approved') return styles.approved;
  if (value === 'rejected' || value === 'suspended') return styles.danger;
  return styles.pending;
};

export default function VendorDashboardView({
  displayName,
  businessName,
  status = 'Pending',
  statusMessage = '',
  storeInfo = [],
  stats = {},
  loading = false,
  error = '',
  onRetry,
  header,
  footer
}) {
  const actions = [
    { title: 'Manage products', description: 'Add, update and manage your product listings.', path: '/vendor/products', Icon: Package },
    { title: 'Customer orders', description: 'Review customer orders and update their progress.', path: '/vendor/orders', Icon: ClipboardList },
    { title: 'Revenue overview', description: 'View sales, pending payments and earnings.', path: '/vendor/revenue', Icon: ChartLine }
  ];

  return (
    <div className={`${styles.page} vendor-dashboard-page`}>
      {header}
      <main className={styles.main}>
        <section className={styles.welcome}>
          <div>
            <p className={styles.eyebrow}>VENDOR WORKSPACE</p>
            <h1>Welcome back, {displayName || 'Vendor'}!</h1>
            <p className={styles.subtitle}>{businessName || 'Your store'} · <span className={statusTone(status)}>{status}</span></p>
          </div>
          <Link className={styles.storeLink} to="/vendor/products">Manage your store <ArrowUpRight size={16}/></Link>
        </section>

        {statusMessage && <div className={statusTone(status) + ' ' + styles.statusNotice} role="status">{statusMessage}</div>}

        {loading ? (
          <div className={styles.message} role="status">Loading your dashboard…</div>
        ) : error ? (
          <div className={styles.error} role="alert"><p>{error}</p><button type="button" onClick={onRetry}>Try again</button></div>
        ) : (
          <>
            <section className={styles.stats} aria-label="Store summary">
              <article className={styles.statCard}><span className={styles.statIcon}><Package size={19}/></span><div><p>Total products</p><strong>{stats.totalProducts || 0}</strong><small>{stats.activeProducts || 0} active listings</small></div></article>
              <article className={styles.statCard}><span className={styles.statIcon}><ClipboardList size={19}/></span><div><p>Orders</p><strong>{stats.totalOrders || 0}</strong><small>Orders containing your products</small></div></article>
              <article className={styles.statCard}><span className={styles.statIcon}><ChartLine size={19}/></span><div><p>Total sales</p><strong>{money(stats.totalSales)}</strong><small>Excludes cancelled and refunded orders</small></div></article>
              <article className={styles.statCard}><span className={styles.statIcon}><Store size={19}/></span><div><p>Pending payments</p><strong>{money(stats.pendingPayments)}</strong><small>Awaiting payment completion</small></div></article>
            </section>

            <section className={styles.contentGrid}>
              <div className={styles.panel}>
                <div className={styles.panelHeading}><div><h2>Store management</h2><p>Manage your products, orders and sales activity.</p></div></div>
                <div className={styles.actions}>
                  {actions.map(({ title, description, path, Icon }) => <Link className={styles.action} key={path} to={path}><span className={styles.actionIcon}><Icon size={20}/></span><span><strong>{title}</strong><small>{description}</small></span><ArrowUpRight size={17}/></Link>)}
                </div>
              </div>

              <aside className={styles.panel}>
                <div className={styles.panelHeading}><div><h2>Store information</h2><p>Your business details</p></div></div>
                <dl className={styles.storeInfo}>
                  {storeInfo.map(item => <div key={item.label}><dt>{item.label}</dt><dd>{item.value || 'Not provided'}</dd></div>)}
                  <div><dt>Account status</dt><dd><span className={statusTone(status)}>{status}</span></dd></div>
                </dl>
              </aside>
            </section>
          </>
        )}
      </main>
      {footer}
    </div>
  );
}
