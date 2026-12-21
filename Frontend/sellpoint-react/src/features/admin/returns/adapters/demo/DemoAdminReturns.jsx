import React, { useMemo, useState } from 'react';
import '../../../../../demo/demoReturn.css';
import { useDemo } from '../../../../../demo/DemoProvider';
import { decideDemoReturnAsAdmin } from '../../../../../demo/demoReturnService';
import DemoAdminPage from '../../../components/DemoAdminPage';
import StatusBadge from '../../../../../components/common/StatusBadge';
const money = value => `$${Number(value || 0).toFixed(2)}`;
export default function DemoAdminReturns() {
  const { demoState, updateDemoState } = useDemo();
  const [notes, setNotes] = useState({});
  const [restock, setRestock] = useState({});
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const requests = useMemo(() => demoState.returnRequests || [], [demoState.returnRequests]);
  const escalated = requests.filter(request => request.status === 'Escalated');
  const decide = (request, decision) => {
    try {
      updateDemoState(currentState => decideDemoReturnAsAdmin(currentState, request.returnId, decision, { restock: Boolean(restock[request.returnId]), notes: notes[request.returnId] || '' }));
      setMessage(`Admin decision saved for return #${request.returnId}.`); setError('');
    } catch (e) { setError(e.message); }
  };
  return <DemoAdminPage active="returns" eyebrow="RETURNS & REFUNDS" title="Return escalations" description="Review customer escalations after a vendor rejection and record the marketplace's final decision.">
    <div className="demo-return-notice">Only escalated requests can be decided here. Approved returns record a simulated refund when payment is available; COD refunds wait for cash collection. No payment provider is contacted.</div>
    {message && <p className="demo-return-message" role="status">{message}</p>}{error && <p className="demo-return-error" role="alert">{error}</p>}
    <section className="demo-admin-return-section" aria-labelledby="admin-escalations-heading">
      <div className="demo-admin-filter-heading"><div><h2 id="admin-escalations-heading">Escalated requests</h2><p>These requests need a final marketplace decision.</p></div><span>{escalated.length} {escalated.length === 1 ? 'request' : 'requests'}</span></div>
    {escalated.length ? <div className="demo-return-list">{escalated.map(request=><article key={request.returnId}>
      <div className="demo-return-card-heading"><div><strong>{request.productName}</strong><small>Return #{request.returnId} · Order #{request.orderId} · {request.customerName}</small></div><StatusBadge status={request.status} /></div>
      <p>{request.quantity} of {request.purchasedQuantity} · {request.variantName || 'Standard item'} · Refund {money(request.refundAmount)}</p><p className="demo-return-reason">Customer reason: {request.reason}</p><p className="demo-return-reason">Escalation: {request.escalation?.explanation || 'No additional explanation provided.'}</p>
      <label className="demo-return-label">Admin decision notes<textarea rows="2" value={notes[request.returnId] || ''} onChange={e=>setNotes({...notes,[request.returnId]:e.target.value})}/></label>
      <label className="demo-return-check"><input type="checkbox" checked={Boolean(restock[request.returnId])} onChange={e=>setRestock({...restock,[request.returnId]:e.target.checked})}/> Returned item is resellable; restore stock to the purchased variant</label>
      <div className="demo-return-actions"><button className="demo-return-primary" onClick={()=>decide(request,'Approved')}>Approve & record refund</button><button className="demo-return-danger" onClick={()=>decide(request,'Rejected')}>Reject escalation</button></div>
    </article>)}</div> : <p className="demo-return-empty">There are no escalated return requests awaiting an admin decision.</p>}
    </section>
    <section className="demo-admin-return-section" aria-labelledby="admin-all-returns-heading">
      <div className="demo-admin-filter-heading"><div><h2 id="admin-all-returns-heading">All return requests</h2><p>Track requests that are pending or have already received a decision.</p></div><span>{requests.length} total</span></div>
    {requests.some(request=>request.status!=='Escalated') ? <div className="demo-return-list">{requests.filter(request=>request.status!=='Escalated').map(request=><article key={request.returnId}><div className="demo-return-card-heading"><div><strong>{request.productName} · #{request.returnId}</strong><small>Order #{request.orderId} · {request.customerName}</small></div><StatusBadge status={request.status} /></div><p>{request.vendorName} · Refund {money(request.refundAmount)}</p></article>)}</div> : <p className="demo-return-empty">There are no other return requests to show.</p>}
    </section>
  </DemoAdminPage>;
}
