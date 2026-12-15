import React, { useMemo, useState } from 'react';
import { CheckCircle2, Clock3, FileText, RefreshCw, ShieldAlert, XCircle } from 'lucide-react';
import { Alert, Button, Dialog, EmptyState, PageHeading } from '../../../../components/common/ui';
import styles from './AdminDisputesView.module.css';

const STATUSES = ['Pending', 'Under Review', 'Resolved', 'Rejected', 'All'];
const ACTIONS = [
  { value: 'UnderReview', label: 'Move to Under Review' },
  { value: 'Resolve', label: 'Resolve without refund' },
  { value: 'Reject', label: 'Reject dispute' },
  { value: 'Refund', label: 'Issue refund' },
  { value: 'CancelOrder', label: 'Cancel order' }
];
const dateLabel = value => value ? new Date(value).toLocaleDateString() : 'Date unavailable';
const displayStatus = status => status === 'Open' ? 'Pending' : status === 'CancelOrder' || status === 'Refund' ? 'Resolved' : status || 'Pending';

export default function AdminDisputesView({ disputes = [], loading = false, error = '', message = '', actionLoading = false, simulated = false, onRetry, onDecision }) {
  const [filter, setFilter] = useState('Pending');
  const [selected, setSelected] = useState(null);
  const [action, setAction] = useState('UnderReview');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState('');
  const normalized = useMemo(() => disputes.map(item => ({ ...item, status: displayStatus(item.status) })), [disputes]);
  const counts = useMemo(() => STATUSES.reduce((result, status) => {
    result[status] = status === 'All' ? normalized.length : normalized.filter(item => item.status === status).length;
    return result;
  }, {}), [normalized]);
  const visible = normalized.filter(item => filter === 'All' || item.status === filter);
  const open = item => {
    setSelected(item);
    setAction('UnderReview');
    setNotes(item.adminNotes || '');
    setFormError('');
  };
  const close = () => { if (!actionLoading) { setSelected(null); setFormError(''); } };
  const submit = async event => {
    event.preventDefault();
    if (!selected) return;
    if (!notes.trim()) { setFormError('Please add an admin note before saving.'); return; }
    try { await onDecision(selected.disputeId, action, notes.trim()); setSelected(null); setFormError(''); }
    catch (err) { setFormError(err.message || 'The decision could not be saved.'); }
  };
  return <main className={styles.page}>
    <PageHeading eyebrow="CUSTOMER & SELLER SUPPORT" title="Dispute management" description="Review order disputes, record decisions and keep related order and payment records aligned." />
    {simulated && <Alert tone="info" role="status">Demo mode: decisions and refunds are simulated in local demo data. No real payment is made.</Alert>}
    <section className={styles.filtersPanel} aria-label="Dispute status filters">
      <div className={styles.filterHeading}><div><h2>Disputes</h2><p>Filter disputes by their current status.</p></div><span>{visible.length} shown</span></div>
      <div className={styles.filters}>{STATUSES.map(status => <button key={status} type="button" className={filter === status ? styles.active : ''} aria-pressed={filter === status} onClick={() => setFilter(status)}>{status}<span>{counts[status]}</span></button>)}</div>
    </section>
    {message && <Alert tone="success" role="status">{message}</Alert>}
    {error && <Alert tone="danger" role="alert">{error} {onRetry && <Button size="sm" variant="secondary" onClick={onRetry}><RefreshCw size={14}/> Try again</Button>}</Alert>}
    {loading ? <div className={styles.state} role="status">Loading disputes…</div> : visible.length === 0 ? <EmptyState title={filter === 'All' ? 'No disputes yet' : `No ${filter.toLowerCase()} disputes`} description="Disputes raised by customers or vendors will appear here." /> :
      <div className={styles.list}>{visible.map(item => <article className={styles.card} key={item.disputeId}>
        <header><div><h3>Dispute #{item.disputeId}</h3><span>Order #{item.orderId}</span></div><span className={styles.status} data-status={item.status.toLowerCase().replaceAll(' ', '-')}>{item.status}</span></header>
        <div className={styles.meta}><span>{item.vendorName ? `Vendor: ${item.vendorName}` : `Customer: ${item.customerName || 'Customer account unavailable'}`}</span><span>{dateLabel(item.createdDate || item.createdAt)}</span></div>
        <p className={styles.reason}>{item.reason || 'No reason provided.'}</p>
        {item.resolutionAction && <p className={styles.resolution}><strong>Decision:</strong> {item.resolutionAction === 'Refund' ? (simulated ? 'Simulated refund recorded' : 'Refund pending manual processing') : item.resolutionAction === 'CancelOrder' ? 'Order cancellation' : item.resolutionAction}</p>}
        {item.adminNotes && <p className={styles.notes}><strong>Admin notes:</strong> {item.adminNotes}</p>}
        <footer><span>{item.status === 'Pending' || item.status === 'Under Review' ? 'Awaiting decision' : 'Decision recorded'}</span><Button size="sm" variant="secondary" onClick={() => open(item)} disabled={item.status === 'Resolved' || item.status === 'Rejected'}><FileText size={15}/> Review</Button></footer>
      </article>)}</div>}
    {selected && <Dialog eyebrow="DISPUTE DECISION" title={`Dispute #${selected.disputeId}`} onClose={close} closeDisabled={actionLoading} className={styles.dialog}>
      <div className={styles.detail}><p><strong>Order:</strong> #{selected.orderId}</p><p><strong>Raised by:</strong> {selected.vendorName ? `Vendor: ${selected.vendorName}` : selected.customerName || 'Customer'}</p><p><strong>Reason:</strong> {selected.reason}</p></div>
      <form onSubmit={submit}>
        <label className={styles.field}>Decision<select value={action} onChange={event => setAction(event.target.value)}>{ACTIONS.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}</select></label>
        {action === 'Refund' && <p className={styles.warning}>{simulated ? 'This records a simulated refund in Demo Mode.' : 'This records a refund request as pending manual processing. It does not transfer money.'}</p>}
        {action === 'CancelOrder' && <p className={styles.warning}>Cancellation is allowed only while the order is eligible for cancellation.</p>}
        <label className={styles.field}>Admin notes<textarea rows="4" maxLength="2000" value={notes} onChange={event => setNotes(event.target.value)} placeholder="Explain the review and decision." /></label>
        {formError && <Alert tone="danger" role="alert">{formError}</Alert>}
        <footer className={styles.dialogActions}><Button type="button" variant="secondary" disabled={actionLoading} onClick={close}>Cancel</Button><Button type="submit" disabled={actionLoading}>{actionLoading ? 'Saving…' : 'Save decision'}</Button></footer>
      </form>
    </Dialog>}
  </main>;
}
