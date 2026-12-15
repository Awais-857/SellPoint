import React, { useMemo, useState } from 'react';
import { Eye, Check, X, ShieldCheck, ShieldOff } from 'lucide-react';
import { Alert, Button, PageHeading } from '../../../../components/common/ui';
import styles from './AdminVendorsView.module.css';

const dateLabel = value => value ? new Date(value).toLocaleDateString() : '—';

export default function AdminVendorsView({ vendors = [], loading, error, actionError, message, actionLoading = false, onRetry, onApprove, onReject, onToggleStatus, onReapproveRejected }) {
  const [filter, setFilter] = useState('all');
  const [selected, setSelected] = useState(null);
  const [decision, setDecision] = useState(null);
  const [reason, setReason] = useState('');
  const [localError, setLocalError] = useState('');
  const filtered = useMemo(() => vendors.filter(vendor => {
    if (filter === 'all') return true;
    if (filter === 'suspended') return vendor.approvalStatus === 'Approved' && !vendor.isActive;
    return vendor.approvalStatus.toLowerCase() === filter;
  }), [vendors, filter]);
  const pending = vendors.filter(vendor => vendor.approvalStatus === 'Pending').length;
  const approved = vendors.filter(vendor => vendor.approvalStatus === 'Approved' && vendor.isActive).length;

  const openDecision = (vendor, type) => { setDecision({ vendor, type }); setReason(''); setLocalError(''); };
  const submitDecision = async event => {
    event.preventDefault();
    if (decision.type === 'reject' && !reason.trim()) { setLocalError('Please provide a rejection reason.'); return; }
    try {
      if (decision.type === 'approve') await onApprove(decision.vendor);
      else if (decision.type === 'reject') await onReject(decision.vendor, reason.trim());
      else if (decision.type === 'reapprove') await onReapproveRejected(decision.vendor);
      else await onToggleStatus(decision.vendor);
      setDecision(null);
      setLocalError('');
    } catch (err) { setLocalError(err.message || 'The vendor decision could not be saved.'); }
  };
  const toggleStatus = vendor => openDecision(vendor, 'toggle');

  return <main className={styles.page}>
    <PageHeading eyebrow="SELLER ACCOUNTS" title="Vendor management" description="Review vendor applications and manage approved seller accounts." />
    <div className={styles.stats} aria-label="Vendor summary">
      <div><span>Total vendors</span><strong>{vendors.length}</strong></div>
      <div><span>Pending approval</span><strong>{pending}</strong></div>
      <div><span>Active vendors</span><strong>{approved}</strong></div>
    </div>
    {(error || actionError) && <Alert tone="danger" role="alert">{error || actionError}{onRetry && error && <button type="button" onClick={onRetry}>Retry</button>}</Alert>}
    {message && <p className={styles.message} role="status">{message}</p>}
    {localError && <Alert tone="danger" role="alert">{localError}</Alert>}
    <div className={styles.toolbar}>
      <div className={styles.filters} role="group" aria-label="Filter vendors">
        {['all','pending','approved','rejected','suspended'].map(value => <button key={value} type="button" aria-pressed={filter === value} className={filter === value ? styles.active : ''} onClick={() => setFilter(value)}>{value === 'all' ? 'All vendors' : value[0].toUpperCase() + value.slice(1)}</button>)}
      </div>
      <span className={styles.count}>{filtered.length} {filtered.length === 1 ? 'vendor' : 'vendors'}</span>
    </div>
    {loading ? <div className={styles.state} role="status">Loading vendors…</div> : filtered.length === 0 ? <div className={styles.empty} role="status"><strong>No vendors found</strong><span>{filter === 'pending' ? 'No vendors are waiting for approval.' : 'There are no vendors in this filter.'}</span></div> :
      <div className={styles.tableWrap}><table className={styles.table}><thead><tr><th>Business</th><th>Owner</th><th>Email</th><th>Registered</th><th>Status</th><th>Actions</th></tr></thead><tbody>
        {filtered.map(vendor => <tr key={vendor.userId}>
          <td><strong>{vendor.businessName || '—'}</strong>{vendor.taxId && <small>Tax ID: {vendor.taxId}</small>}</td>
          <td>{vendor.ownerName || '—'}</td><td>{vendor.email || '—'}</td><td>{dateLabel(vendor.registeredDate)}</td>
          <td><span className={styles.badge} data-status={vendor.approvalStatus.toLowerCase()}>{vendor.approvalStatus}</span>{vendor.approvalStatus === 'Approved' && !vendor.isActive && <small className={styles.suspended}>Suspended</small>}</td>
          <td><div className={styles.actions}>
            <Button size="sm" variant="secondary" onClick={() => setSelected(vendor)}><Eye size={15}/> View</Button>
            {vendor.approvalStatus === 'Pending' && <><Button size="sm" onClick={() => openDecision(vendor,'approve')}><Check size={15}/> Approve</Button><Button size="sm" variant="danger" onClick={() => openDecision(vendor,'reject')}><X size={15}/> Reject</Button></>}
            {vendor.approvalStatus === 'Approved' && <Button size="sm" variant="secondary" onClick={() => toggleStatus(vendor)} disabled={actionLoading}>{vendor.isActive ? <><ShieldOff size={15}/> Suspend</> : <><ShieldCheck size={15}/> Activate</>}</Button>}
            {vendor.approvalStatus === 'Rejected' && onReapproveRejected && <Button size="sm" onClick={() => openDecision(vendor, 'reapprove')}><Check size={15}/> Approve</Button>}
          </div></td>
        </tr>)}
      </tbody></table></div>}
    {selected && <div className={styles.backdrop} onMouseDown={event => { if (event.target === event.currentTarget) setSelected(null); }}>
      <section className={styles.dialog} role="dialog" aria-modal="true" aria-labelledby="vendor-detail-title">
        <header><h2 id="vendor-detail-title">{selected.businessName || 'Vendor details'}</h2><button type="button" onClick={() => setSelected(null)} aria-label="Close details">×</button></header>
        <dl>{[['Business name',selected.businessName],['Owner',selected.ownerName],['Email',selected.email],['Tax ID',selected.taxId],['Business phone',selected.businessPhone],['Registered',dateLabel(selected.registeredDate)],['Approval status',selected.approvalStatus],['Account status',selected.approvalStatus === 'Approved' ? (selected.isActive ? 'Active' : 'Suspended') : '—'],['Rejection reason',selected.rejectionReason]].filter(([,value]) => value).map(([label,value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
        <footer><Button variant="secondary" onClick={() => setSelected(null)}>Close</Button></footer>
      </section>
    </div>}
    {decision && <div className={styles.backdrop} onMouseDown={event => { if (event.target === event.currentTarget && !actionLoading) setDecision(null); }}>
      <section className={styles.dialog} role="dialog" aria-modal="true" aria-labelledby="vendor-decision-title">
        <header><h2 id="vendor-decision-title">{decision.type === 'approve' || decision.type === 'reapprove' ? 'Approve vendor' : decision.type === 'toggle' ? (decision.vendor.isActive ? 'Suspend vendor' : 'Activate vendor') : 'Reject vendor application'}</h2><button type="button" disabled={actionLoading} onClick={() => setDecision(null)} aria-label="Close decision">×</button></header>
        <p>{decision.type === 'approve' || decision.type === 'reapprove' ? <>Approve <strong>{decision.vendor.businessName}</strong>? This vendor will be able to manage their store.</> : decision.type === 'toggle' ? <>{decision.vendor.isActive ? 'Suspend' : 'Activate'} <strong>{decision.vendor.businessName}</strong>?</> : <>Reject the application from <strong>{decision.vendor.businessName}</strong>. A reason is required.</>}</p>
        {decision.type === 'reject' && <form onSubmit={submitDecision}>
          <label className={styles.reasonLabel}>Rejection reason<textarea autoFocus rows="4" maxLength="1000" value={reason} onChange={event => setReason(event.target.value)} placeholder="Explain why this application is being rejected." required /></label>
          {localError && <p className={styles.formError} role="alert">{localError}</p>}
          <footer><Button type="button" variant="secondary" disabled={actionLoading} onClick={() => setDecision(null)}>Cancel</Button><Button type="submit" variant="danger" disabled={actionLoading}>{actionLoading ? 'Saving…' : 'Confirm rejection'}</Button></footer>
        </form>}
        {decision.type !== 'reject' && <footer><Button variant="secondary" disabled={actionLoading} onClick={() => setDecision(null)}>Cancel</Button><Button disabled={actionLoading} onClick={submitDecision}>{actionLoading ? 'Saving…' : decision.type === 'toggle' ? 'Confirm' : 'Confirm approval'}</Button></footer>}
      </section>
    </div>}
  </main>;
}
