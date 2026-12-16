import React from 'react';
import { Alert, PageHeading } from '../../../../components/common/ui';
import styles from './VendorRevenueView.module.css';

const formatCurrency = value => new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2
}).format(Number(value) || 0);

const formatDate = value => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleDateString();
};

const summaryCards = [
  { key: 'totalSales', label: 'Total sales', format: formatCurrency },
  { key: 'monthlySales', label: 'This month', format: formatCurrency },
  { key: 'pendingPayments', label: 'Pending payments', format: formatCurrency, pending: true },
  { key: 'totalOrders', label: 'Total orders', format: value => Number(value || 0).toLocaleString() },
  { key: 'averageOrderValue', label: 'Average order value', format: formatCurrency },
  { key: 'orderProgress', label: 'Pending / shipped', format: (_, summary) => `${summary.pendingOrders || 0} / ${summary.shippedOrders || 0}` }
];

export default function VendorRevenueView({
  loading,
  error,
  description = 'Review your store sales, payment activity and revenue trends.',
  chartTitle = 'Revenue overview',
  summaryCardNotes = {},
  summary = {},
  transactions = [],
  chartData = [],
  period,
  onPeriodChange,
  onRetry,
  onViewOrders,
  onManageProducts,
  onPrint
}) {
  const maxRevenue = Math.max(0, ...chartData.map(item => Number(item.totalRevenue) || 0));
  const hasProductDetails = transactions.some(item => item.productName);
  const hasPaymentStatus = transactions.some(item => item.paymentStatus);

  return (
    <main className={styles.page}>
      <div className={styles.content}>
        <PageHeading
          eyebrow="STORE PERFORMANCE"
          title="Revenue overview"
          description={description}
          action={
            <div className={styles.periodSelector} aria-label="Revenue period">
              <button type="button" className={period === 'monthly' ? styles.active : ''} aria-pressed={period === 'monthly'} onClick={() => onPeriodChange('monthly')}>Monthly</button>
              <button type="button" className={period === 'yearly' ? styles.active : ''} aria-pressed={period === 'yearly'} onClick={() => onPeriodChange('yearly')}>Yearly</button>
            </div>
          }
        />

        {error && <Alert tone="danger" className={styles.error} role="alert">
          <span>{error}</span>
          <button type="button" onClick={onRetry}>Try again</button>
        </Alert>}

        {loading ? (
          <div className={styles.state} role="status">Loading revenue data…</div>
        ) : (
          <>
            <section className={styles.stats} aria-label="Revenue summary">
              {summaryCards.map(card => (
                <article className={styles.statCard} key={card.key}>
                  <span>{card.label}</span>
                  <strong className={card.pending ? styles.pending : ''}>
                    {card.key === 'orderProgress' ? card.format(null, summary) : card.format(summary[card.key])}
                  </strong>
                  {summaryCardNotes[card.key] && <small>{summaryCardNotes[card.key]}</small>}
                  {card.key === 'totalOrders' && <small>{Number(summary.deliveredOrders || 0)} delivered</small>}
                </article>
              ))}
            </section>

            <section className={styles.panel} aria-labelledby="revenue-chart-title">
              <div className={styles.panelHeading}>
                <h2 id="revenue-chart-title">{chartTitle}</h2>
              </div>
              {chartData.length === 0 ? (
                <div className={styles.empty}>No revenue data available for the selected period.</div>
              ) : (
                <div className={styles.chart} role="list" aria-label="Revenue chart">
                  {chartData.map((item, index) => {
                    const amount = Number(item.totalRevenue) || 0;
                    const height = maxRevenue > 0 ? Math.max(6, amount / maxRevenue * 190) : 6;
                    return <div className={styles.chartColumn} role="listitem" key={item.label || item.period || index}>
                      <strong>{formatCurrency(amount)}</strong>
                      <div className={styles.barTrack}><span className={styles.bar} style={{ height: `${height}px` }} /></div>
                      <span>{item.label || item.period}</span>
                    </div>;
                  })}
                </div>
              )}
            </section>

            <section className={styles.panel} aria-labelledby="transactions-title">
              <div className={styles.panelHeading}>
                <h2 id="transactions-title">Recent transactions</h2>
                <p>Latest orders containing products from your store</p>
              </div>
              {transactions.length === 0 ? <div className={styles.empty}>No transactions available yet.</div> : (
                <div className={styles.tableWrap}>
                  <table className={styles.table}>
                    <thead><tr>
                      <th>Order</th><th>Customer</th><th>Date</th>
                      {hasProductDetails && <th>Product</th>}
                      <th>Amount</th><th>Status</th>
                      {hasPaymentStatus && <th>Payment</th>}
                    </tr></thead>
                    <tbody>{transactions.map((item, index) => (
                      <tr key={item.transactionId || `${item.orderId}-${item.productName || index}`}>
                        <td>#{item.orderId}</td>
                        <td>{item.customerName || '—'}</td>
                        <td>{formatDate(item.orderDate)}</td>
                        {hasProductDetails && <td>{item.productName ? `${item.productName}${item.quantity ? ` × ${item.quantity}` : ''}` : '—'}</td>}
                        <td className={styles.amount}>{formatCurrency(item.totalAmount ?? item.amount)}</td>
                        <td><span className={styles.status}>{item.orderStatus || '—'}</span></td>
                        {hasPaymentStatus && <td><span className={styles.status}>{item.paymentStatus || '—'}</span></td>}
                      </tr>
                    ))}</tbody>
                  </table>
                </div>
              )}
            </section>

            <section className={`${styles.panel} ${styles.quickActionsPanel}`}>
              <div className={styles.panelHeading}><h2>Quick actions</h2><p>Continue managing your store</p></div>
              <div className={styles.actions}>
                <button type="button" onClick={onViewOrders}>View all orders</button>
                <button type="button" onClick={onManageProducts}>Manage products</button>
                <button type="button" onClick={onPrint}>Print report</button>
              </div>
            </section>
          </>
        )}
      </div>
    </main>
  );
}
