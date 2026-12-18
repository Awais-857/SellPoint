import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight, ChartLine, ClipboardList, CreditCard, Package,
  RotateCcw, Scale, Star, Store, Tags, Users, Wallet
} from 'lucide-react';
import styles from './AdminDashboardView.module.css';

const money = value => new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD'
}).format(Number(value || 0));

const icons = {
  users: Users,
  store: Store,
  package: Package,
  tags: Tags,
  orders: ClipboardList,
  wallet: Wallet,
  payments: CreditCard,
  disputes: Scale,
  reviews: Star,
  reports: ChartLine,
  returns: RotateCcw
};

export default function AdminDashboardView({
  displayName = 'Admin',
  stats = [],
  actions = [],
  description = 'Monitor marketplace activity and manage SellPoint.',
  loading = false,
  error = '',
  onRetry,
  header
}) {
  return (
    <div className={`${styles.page} admin-dashboard-page`}>
      {header}
      <main className={styles.main}>
        <section className={styles.welcome}>
          <div>
            <p className={styles.eyebrow}>MARKETPLACE CONTROL CENTRE</p>
            <h1>Welcome back, {displayName}!</h1>
            <p className={styles.subtitle}>{description}</p>
          </div>
        </section>

        {loading ? (
          <div className={styles.message} role="status">Loading marketplace overview…</div>
        ) : error ? (
          <div className={styles.error} role="alert">
            <p>{error}</p>
            <button type="button" onClick={onRetry}>Try again</button>
          </div>
        ) : (
          <>
            <section className={styles.stats} aria-label="Marketplace statistics">
              {stats.map(item => (
                <article className={styles.statCard} key={item.label}>
                  <span className={styles.statIcon}>{item.icon && React.createElement(icons[item.icon] || ChartLine, { size: 19 })}</span>
                  <div>
                    <p>{item.label}</p>
                    <strong>{item.value}</strong>
                    {item.detail && <small>{item.detail}</small>}
                  </div>
                </article>
              ))}
            </section>

            <section className={styles.panel}>
              <div className={styles.panelHeading}>
                <div>
                  <h2>Administration</h2>
                  <p>Choose an area to manage the marketplace.</p>
                </div>
              </div>
              <div className={styles.actions}>
                {actions.map(action => {
                  const Icon = icons[action.icon] || ChartLine;
                  return (
                    <Link className={styles.action} key={action.path} to={action.path}>
                      <span className={styles.actionIcon}><Icon size={20}/></span>
                      <span>
                        <strong>{action.title}</strong>
                        <small>{action.description}</small>
                      </span>
                      <ArrowUpRight size={17}/>
                    </Link>
                  );
                })}
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}
