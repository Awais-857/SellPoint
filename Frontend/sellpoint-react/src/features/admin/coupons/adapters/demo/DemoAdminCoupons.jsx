import React, { useState } from 'react';
import { Ticket, TicketCheck, ShoppingBag, Percent } from 'lucide-react';
import { useDemo } from '../../../../../demo/DemoProvider';
import { saveDemoCoupon, toggleDemoCouponActive } from '../../../../../demo/demoCouponService';
import DemoAdminPage from '../../../components/DemoAdminPage';
import { Card } from '../../../../../components/common/ui';
import StatusBadge from '../../../../../components/common/StatusBadge';
const money = value => `$${Number(value || 0).toFixed(2)}`;
const dateLabel = value => value ? new Date(value).toLocaleDateString() : '—';
function StatCards({ items }) { return <div className="demo-admin-stats demo-dashboard-stat-grid">{items.map(([label,value,detail,Icon]) => <Card className="demo-dashboard-stat demo-admin-stat-with-icon" key={label}><span className="demo-admin-stat-icon" aria-hidden="true"><Icon size={19} /></span><div className="demo-admin-stat-content"><span>{label}</span><strong>{value}</strong><small>{detail}</small></div></Card>)}</div>; }
export default function DemoAdminCoupons() {
  const { demoState, updateDemoState } = useDemo();
  const blank = { code: '', discountType: 'percentage', discountValue: '10', minimumSubtotal: '0', startsAt: '', expiresAt: '', usageLimit: '', perCustomerLimit: '' };
  const [values, setValues] = useState(blank);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState('');
  const save = event => {
    event.preventDefault();
    try {
      updateDemoState(currentState => saveDemoCoupon(currentState, values, editingId));
      setMessage(editingId ? 'Coupon updated.' : 'Coupon created.');
      setValues(blank);
      setEditingId(null);
    } catch (error) { setMessage(error.message); }
  };
  const edit = coupon => {
    setEditingId(coupon.couponId);
    setValues({ code: coupon.code, discountType: coupon.discountType, discountValue: String(coupon.discountValue),
      minimumSubtotal: String(coupon.minimumSubtotal || 0), startsAt: coupon.startsAt || '', expiresAt: coupon.expiresAt || '',
      usageLimit: coupon.usageLimit == null ? '' : String(coupon.usageLimit),
      perCustomerLimit: coupon.perCustomerLimit == null ? '' : String(coupon.perCustomerLimit) });
    setMessage('');
  };
  const toggle = coupon => {
    try { updateDemoState(currentState => toggleDemoCouponActive(currentState, coupon.couponId)); setMessage(`Coupon ${coupon.code} status updated.`); }
    catch (error) { setMessage(error.message); }
  };
  const coupons = (demoState.coupons || []).slice().sort((a,b) => a.code.localeCompare(b.code));
  return <DemoAdminPage active="coupons" eyebrow="SALES PROMOTIONS" title="Coupons & promotions" description="Create percentage or fixed discounts, set limits and track redemptions. One coupon is allowed per order; shipping is not discounted.">
    {message && <p className="demo-admin-message" role="status">{message}</p>}
    <section className="demo-admin-report-card demo-coupon-admin-form" aria-labelledby="demo-coupon-form-title">
      <div className="demo-coupon-form-intro"><h2 id="demo-coupon-form-title">{editingId ? 'Edit coupon' : 'Create coupon'}</h2><p>Set the discount, minimum order value and redemption limits for this promotion.</p></div>
      <form onSubmit={save}>
        <label>Coupon code<input required maxLength="24" value={values.code} onChange={e=>setValues(v=>({...v,code:e.target.value.toUpperCase()}))} placeholder="e.g. WELCOME10"/></label>
        <div className="demo-coupon-form-grid">
          <label>Discount type<select value={values.discountType} onChange={e=>setValues(v=>({...v,discountType:e.target.value}))}><option value="percentage">Percentage (%)</option><option value="fixed">Fixed amount ($)</option></select></label>
          <label>Discount value<input required type="number" min="0.01" step="0.01" max={values.discountType==='percentage'?'100':undefined} value={values.discountValue} onChange={e=>setValues(v=>({...v,discountValue:e.target.value}))}/></label>
          <label>Minimum subtotal ($)<input type="number" min="0" step="0.01" value={values.minimumSubtotal} onChange={e=>setValues(v=>({...v,minimumSubtotal:e.target.value}))}/></label>
          <label>Total usage limit<input type="number" min="1" step="1" value={values.usageLimit} onChange={e=>setValues(v=>({...v,usageLimit:e.target.value}))} placeholder="Unlimited"/></label>
          <label>Uses per customer<input type="number" min="1" step="1" value={values.perCustomerLimit} onChange={e=>setValues(v=>({...v,perCustomerLimit:e.target.value}))} placeholder="Unlimited"/></label>
          <label>Start date<input type="date" value={values.startsAt} onChange={e=>setValues(v=>({...v,startsAt:e.target.value}))}/></label>
          <label>Expiry date<input type="date" value={values.expiresAt} onChange={e=>setValues(v=>({...v,expiresAt:e.target.value}))}/></label>
        </div>
        <div className="demo-admin-coupon-actions"><button className="demo-admin-primary" type="submit">{editingId ? 'Save changes' : 'Create coupon'}</button>{editingId && <button type="button" onClick={()=>{setValues(blank);setEditingId(null);setMessage('Editing cancelled.');}}>Cancel</button>}</div>
      </form>
    </section>
    <StatCards items={[['Coupons',coupons.length,'Created promotion codes',Ticket],['Active coupons',coupons.filter(c=>c.isActive).length,'Available subject to rules',TicketCheck],['Total redemptions',coupons.reduce((sum,c)=>sum+Number(c.usageCount||0),0),'Orders using coupons',ShoppingBag],['Discount types',new Set(coupons.map(c=>c.discountType)).size,'Percentage and fixed',Percent]]}/>
    {coupons.length ? <div className="demo-admin-table-wrap"><table className="demo-admin-table"><thead><tr><th>Code</th><th>Discount</th><th>Minimum</th><th>Usage</th><th>Per customer</th><th>Validity</th><th>Redemptions</th><th>Status</th><th>Actions</th></tr></thead><tbody>
      {coupons.map(coupon=><tr key={coupon.couponId}><td><strong>{coupon.code}</strong></td><td>{coupon.discountType==='percentage'?`${coupon.discountValue}%`:money(coupon.discountValue)}</td><td>{money(coupon.minimumSubtotal)}</td><td>{coupon.usageCount||0}{coupon.usageLimit==null?'':` / ${coupon.usageLimit}`}</td><td>{coupon.perCustomerLimit??'Unlimited'}</td><td>{dateLabel(coupon.startsAt)} – {dateLabel(coupon.expiresAt)}</td><td><div className="demo-coupon-redemptions">{(coupon.redemptions || []).length ? (coupon.redemptions || []).map(redemption => <span key={redemption.orderId}>Order #{redemption.orderId}<small>{demoState.customers.find(customer => Number(customer.userId) === Number(redemption.customerId))?.name || `Customer #${redemption.customerId}`}</small></span>) : <span className="demo-coupon-no-redemptions">No uses yet</span>}</div></td><td><StatusBadge status={coupon.isActive ? 'Active' : 'Inactive'} /></td><td><button onClick={()=>edit(coupon)}>Edit</button> <button onClick={()=>toggle(coupon)}>{coupon.isActive?'Deactivate':'Activate'}</button></td></tr>)}
    </tbody></table></div> : <p className="demo-admin-empty">No coupons have been created yet. Use the form above to add your first promotion.</p>}
    <p className="demo-shop-muted">Used coupons are retained for order history and cannot be deleted. Deactivate a coupon to stop new redemptions. Failed card payments and eligible cancellations release the reserved usage.</p>
  </DemoAdminPage>;
}

