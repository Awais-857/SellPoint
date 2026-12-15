import React, { useMemo } from 'react';
import { CalendarDays, Download, Package, Printer, ShoppingCart, Store, Users } from 'lucide-react';
import { PageHeading } from '../../../../components/common/ui';
import styles from './AdminReportsView.module.css';

const money = value => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(value || 0));
const dateLabel = (value, grouping) => {
  if (!value) return '—';
  if (grouping === 'yearly') return String(value).slice(0, 4);
  const date = new Date(String(value).length === 7 ? value + '-01T00:00:00' : String(value) + 'T00:00:00');
  if (Number.isNaN(date.getTime())) return value;
  return grouping === 'daily' ? date.toLocaleDateString() : grouping === 'weekly' ? `Week of ${date.toLocaleDateString()}` : date.toLocaleDateString(undefined, { month: 'short', year: 'numeric' });
};

const statIcons = [Users, Store, Package, ShoppingCart];

export default function AdminReportsView({
  filters, onFiltersChange, stats = [], reportData = [], topProducts = [], topVendors = [],
  loading = false, error = '', onRetry
}) {
  const validRange = !filters.fromDate || !filters.toDate || filters.fromDate <= filters.toDate;
  const maxRevenue = Math.max(1, ...reportData.map(row => Number(row.totalRevenue || 0)));
  const totals = useMemo(() => reportData.reduce((result, row) => ({
    totalOrders: result.totalOrders + Number(row.totalOrders || 0),
    totalRevenue: result.totalRevenue + Number(row.totalRevenue || 0),
    totalSubTotal: result.totalSubTotal + Number(row.totalSubTotal || 0),
    totalShipping: result.totalShipping + Number(row.totalShipping || 0),
    totalTax: result.totalTax + Number(row.totalTax || 0)
  }), { totalOrders: 0, totalRevenue: 0, totalSubTotal: 0, totalShipping: 0, totalTax: 0 }), [reportData]);

  const exportCsv = () => {
    if (!reportData.length || !validRange) return;
    const rows = [
      ['Period', 'Orders', 'Revenue', 'Subtotal', 'Shipping', 'Tax', 'Average order value'],
      ...reportData.map(row => [row.period, row.totalOrders, row.totalRevenue, row.totalSubTotal, row.totalShipping, row.totalTax, row.averageOrderValue])
    ];
    const csv = rows.map(row => row.map(value => '"' + String(value ?? '').replace(/"/g, '""') + '"').join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob(['\\uFEFF', csv], { type: 'text/csv;charset=utf-8;' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `sellpoint_sales_report_${filters.grouping}_${filters.fromDate}_to_${filters.toDate}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return <main className={styles.page}>
    <PageHeading eyebrow="MARKETPLACE PERFORMANCE" title="Reports & analytics" description="Explore sales activity and marketplace performance for the selected reporting period." />
    <section className={styles.stats} aria-label="Marketplace overview">
      {stats.map((item, index) => {
        const Icon = statIcons[index % statIcons.length];
        return <article className={styles.statCard} key={item.label}>
          <span className={styles.statIcon}><Icon size={19} aria-hidden="true" /></span>
          <div><span>{item.label}</span><strong>{item.value}</strong><small>{item.detail}</small></div>
        </article>;
      })}
    </section>

    <section className={styles.filters} aria-label="Report filters">
      <div className={styles.filterHeading}><CalendarDays size={18} /><div><strong>Report period</strong><span>Choose a date range and how sales should be grouped.</span></div></div>
      <div className={styles.filterControls}>
        <label>Group by
          <select value={filters.grouping} onChange={event => onFiltersChange({ ...filters, grouping: event.target.value })}>
            <option value="daily">Daily</option><option value="weekly">Weekly</option><option value="monthly">Monthly</option><option value="yearly">Yearly</option>
          </select>
        </label>
        <label>From
          <input type="date" value={filters.fromDate} max={filters.toDate || undefined} onChange={event => onFiltersChange({ ...filters, fromDate: event.target.value })} />
        </label>
        <label>To
          <input type="date" value={filters.toDate} min={filters.fromDate || undefined} onChange={event => onFiltersChange({ ...filters, toDate: event.target.value })} />
        </label>
        <div className={styles.actions}>
          <button type="button" className={styles.secondaryButton} onClick={() => window.print()}><Printer size={15}/> Print / Save PDF</button>
          <button type="button" className={styles.primaryButton} onClick={exportCsv} disabled={!reportData.length || !validRange}><Download size={15}/> Export CSV</button>
        </div>
      </div>
      {!validRange && <p className={styles.validation} role="alert">The start date must be earlier than or equal to the end date.</p>}
    </section>

    {error && <div className={styles.error} role="alert"><span>{error}</span>{onRetry && <button type="button" onClick={onRetry}>Retry</button>}</div>}

    <section className={styles.chartCard}>
      <div className={styles.sectionHeading}><div><h2>Sales by {filters.grouping}</h2><p>{filters.fromDate} to {filters.toDate}</p></div><strong>{money(totals.totalRevenue)}</strong></div>
      {loading ? <div className={styles.state} role="status">Loading report data…</div> : !validRange || !reportData.length ? <div className={styles.empty}><strong>No sales records found</strong><span>Try another date range or reporting group.</span></div> :
        <div className={styles.chart} role="img" aria-label={`Sales revenue by ${filters.grouping}`}>
          {reportData.map(row => <div className={styles.barColumn} key={row.period} title={`${dateLabel(row.period, filters.grouping)}: ${money(row.totalRevenue)}`}>
            <strong>{money(row.totalRevenue)}</strong>
            <span className={styles.barTrack}><i style={{ height: `${Math.max(3, Number(row.totalRevenue || 0) / maxRevenue * 100)}%` }} /></span>
            <small>{dateLabel(row.period, filters.grouping)}</small>
          </div>)}
        </div>}
    </section>

    <div className={styles.rankings}>
      <section className={styles.panel}>
        <div className={styles.sectionHeading}><div><h2>Top products</h2><p>Best-performing products in this date range.</p></div></div>
        {loading ? <div className={styles.state}>Loading products…</div> : validRange && topProducts.length ? <ol className={styles.rankingList}>
          {topProducts.map((item, index) => <li key={item.productId || item.productName}><span className={styles.rank}>{index + 1}</span><div><strong>{item.productName}</strong><small>{Number(item.unitsSold || 0)} units sold</small></div><b>{money(item.revenue)}</b></li>)}
        </ol> : <div className={styles.empty}>No product sales in this date range.</div>}
      </section>
      <section className={styles.panel}>
        <div className={styles.sectionHeading}><div><h2>Top vendors</h2><p>Highest marketplace sales in this date range.</p></div></div>
        {loading ? <div className={styles.state}>Loading vendors…</div> : validRange && topVendors.length ? <ol className={styles.rankingList}>
          {topVendors.map((item, index) => <li key={item.vendorId || item.businessName}><span className={styles.rank}>{index + 1}</span><div><strong>{item.businessName}</strong><small>{item.orders != null ? `${Number(item.orders)} orders` : `${Number(item.unitsSold || 0)} units sold`}</small></div><b>{money(item.revenue)}</b></li>)}
        </ol> : <div className={styles.empty}>No vendor sales in this date range.</div>}
      </section>
    </div>

    <section className={styles.panel}>
      <div className={styles.sectionHeading}><div><h2>Sales report details</h2><p>Totals for each {filters.grouping === 'daily' ? 'day' : filters.grouping === 'weekly' ? 'week' : filters.grouping === 'yearly' ? 'year' : 'month'}.</p></div></div>
      {loading ? <div className={styles.state}>Loading report details…</div> : !validRange || !reportData.length ? <div className={styles.empty}>No report rows to display.</div> :
        <div className={styles.tableWrap}><table className={styles.table}><thead><tr><th>Period</th><th>Orders</th><th>Revenue</th><th>Subtotal</th><th>Shipping</th><th>Tax</th><th>Average order</th></tr></thead>
          <tbody>{reportData.map(row => <tr key={row.period}><td>{dateLabel(row.period, filters.grouping)}</td><td>{row.totalOrders}</td><td>{money(row.totalRevenue)}</td><td>{money(row.totalSubTotal)}</td><td>{money(row.totalShipping)}</td><td>{money(row.totalTax)}</td><td>{money(row.averageOrderValue)}</td></tr>)}</tbody>
          <tfoot><tr><th>Total</th><th>{totals.totalOrders}</th><th>{money(totals.totalRevenue)}</th><th>{money(totals.totalSubTotal)}</th><th>{money(totals.totalShipping)}</th><th>{money(totals.totalTax)}</th><th>—</th></tr></tfoot>
        </table></div>}
    </section>
  </main>;
}
