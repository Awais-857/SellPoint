import React, { useState } from 'react';
import { useDemo } from '../../../../../demo/DemoProvider';
import { moderateAdminReview } from '../../../../../demo/demoAdminService';
import DemoAdminPage from '../../../components/DemoAdminPage';
const dateLabel = value => value ? new Date(value).toLocaleDateString() : '—';
export default function DemoAdminReviews() {
  const {demoState,updateDemoState}=useDemo();
  const [filter,setFilter]=useState('Pending');
  const [message,setMessage]=useState('');
  const reviews=demoState.reviews.filter(r=>filter==='All'||r.status===filter);
  const decide=(id,status)=>{
    let reason='';
    if(status==='Rejected'){
      reason=window.prompt('Optional reason for rejecting this review:')||'';
    }
    try{
      updateDemoState(currentState => moderateAdminReview(currentState,id,status,reason));
      setMessage(status==='Removed'?'Review removed from the public marketplace.':`Review ${status.toLowerCase()}.`);
    }catch(e){setMessage(e.message);}
  };
  return <DemoAdminPage active="reviews" eyebrow="CONTENT MODERATION" title="Review moderation" description="Approve or reject customer-submitted reviews, or remove previously moderated content.">
    <section className="demo-admin-filter-panel" aria-label="Review status filters">
      <div className="demo-admin-filter-heading"><div><h2>Filter reviews</h2><p>Choose a moderation status to narrow the review list.</p></div><span>{reviews.length} shown</span></div>
      <div className="demo-admin-filter">{['Pending','Approved','Rejected','Removed','All'].map(x=><button key={x} type="button" className={filter===x?'active':''} aria-pressed={filter===x} onClick={()=>setFilter(x)}>{x} <span>({x==='All'?demoState.reviews.length:demoState.reviews.filter(item=>item.status===x).length})</span></button>)}</div>
    </section>
    {message&&<p className="demo-admin-message" role="status">{message}</p>}
    {reviews.length ? <div className="demo-admin-review-list">{reviews.map(r=><article key={r.reviewId}>
      <div><strong>{r.productName}</strong><span>{'★'.repeat(r.rating)}{'☆'.repeat(5-r.rating)}</span><small>{r.customerName} · {dateLabel(r.createdAt)} · {r.verifiedPurchase?'Verified purchase':'Seeded sample review'}</small></div>
      <p>{r.comment||'No comment provided.'}</p>
      {r.vendorResponse&&<div className="demo-vendor-review-response"><strong>Vendor response · {r.vendorResponse.vendorName}</strong><p>{r.vendorResponse.comment}</p></div>}
      {r.moderationReason&&<small>{r.moderationReason}</small>}
      <div className="demo-admin-review-actions"><span className="demo-admin-pill">{r.status}</span>{r.status==='Pending'&&<><button onClick={()=>decide(r.reviewId,'Approved')}>Approve</button><button className="danger" onClick={()=>decide(r.reviewId,'Rejected')}>Reject</button></>}{['Approved','Rejected'].includes(r.status)&&<button className="danger" onClick={()=>decide(r.reviewId,'Removed')}>Remove</button>}</div>
    </article>)}</div> : <p className="demo-admin-empty">There are no {filter === 'All' ? '' : filter.toLowerCase() + ' '}reviews to display.</p>}
  </DemoAdminPage>;
}



