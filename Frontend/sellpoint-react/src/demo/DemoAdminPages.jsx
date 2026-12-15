import React, { useMemo, useState } from 'react';
import { useDemo } from './DemoProvider';
import {
  getAdminOverview, getAdminReport, getAdminTopProducts, getAdminTopVendors,
  moderateAdminProduct, saveAdminCategory, toggleCategoryActive, toggleVendorActive,
  updateAdminDispute, updateAdminOrderStatus, updateVendorApproval
} from './demoAdminService';
import './demoAdmin.css';
import { DemoDashboardChrome } from './DemoDashboardChrome';
import DemoAdminPage from '../features/admin/components/DemoAdminPage';
import { Card } from '../components/common/ui';
import AdminDashboardView from '../components/AdminDashboardView';

const money = value => `$${Number(value || 0).toFixed(2)}`;
const dateLabel = value => value ? new Date(value).toLocaleDateString() : '—';

function AdminHeader({ active }) {
  return <DemoDashboardChrome role="admin" active={active} />;
}

function useAdminState() {
  const { demoState, updateDemoState, session } = useDemo();
  return { demoState, updateDemoState, session };
}


function StatCards({ items }) {
  return <div className="demo-admin-stats demo-dashboard-stat-grid">{items.map(([label,value,detail]) => <Card className="demo-dashboard-stat" key={label}><div className="demo-admin-stat-content"><span>{label}</span><strong>{value}</strong><small>{detail}</small></div></Card>)}</div>;
}

export function DemoAdminDashboard() {
  const { demoState, session } = useAdminState();
  const stats = getAdminOverview(demoState);
  const cards = [
    { label: 'Customers', value: stats.totalCustomers.toLocaleString(), detail: 'Demo customer accounts', icon: 'users' },
    { label: 'Vendors', value: stats.totalVendors.toLocaleString(), detail: `${stats.approvedVendors} approved · ${stats.pendingVendors} pending`, icon: 'store' },
    { label: 'Products', value: stats.totalProducts.toLocaleString(), detail: `${stats.activeProducts} active · ${stats.pendingProducts} pending approval`, icon: 'package' },
    { label: 'Orders', value: stats.totalOrders.toLocaleString(), detail: `${stats.pendingOrders} pending or processing`, icon: 'orders' },
    { label: 'Marketplace sales', value: money(stats.totalRevenue), detail: 'Excludes cancelled and refunded orders', icon: 'reports' },
    { label: 'Open disputes', value: stats.openDisputes.toLocaleString(), detail: 'Need admin attention', icon: 'disputes' },
    { label: 'Pending reviews', value: stats.pendingReviews.toLocaleString(), detail: 'Awaiting moderation', icon: 'reviews' },
    { label: 'Pending vendors', value: stats.pendingVendors.toLocaleString(), detail: 'Awaiting approval', icon: 'store' }
  ];
  const actions = [
    { title: 'Vendor management', description: 'Approve applications and manage seller accounts.', path: '/admin/vendors', icon: 'users' },
    { title: 'Product moderation', description: 'Review vendor product submissions.', path: '/admin/products', icon: 'package' },
    { title: 'Category management', description: 'Organise the marketplace catalogue.', path: '/admin/categories', icon: 'tags' },
    { title: 'Order management', description: 'Monitor all marketplace orders.', path: '/admin/orders', icon: 'orders' },
    { title: 'Payments', description: 'Review payment records and simulated refunds.', path: '/admin/payments', icon: 'payments' },
    { title: 'Disputes', description: 'Review and record dispute decisions.', path: '/admin/disputes', icon: 'disputes' },
    { title: 'Review moderation', description: 'Moderate customer product reviews.', path: '/admin/reviews', icon: 'reviews' },
    { title: 'Sales reports', description: 'Explore marketplace sales and trends.', path: '/admin/reports', icon: 'reports' },
    { title: 'Returns', description: 'Review escalated customer return requests.', path: '/admin/returns', icon: 'returns' }
  ];
  return (
    <AdminDashboardView
      displayName={session?.displayName || 'Marketplace admin'}
      stats={cards}
      actions={actions}
      description="A marketplace-wide overview using fictional SellPoint demo data."
      header={<AdminHeader active="dashboard" />}
    />
  );
}

export function DemoAdminVendors() {
  const { demoState, updateDemoState } = useAdminState();
  const [filter,setFilter] = useState('All');
  const [message,setMessage] = useState('');
  const filtered = demoState.vendors.filter(v => filter === 'All' || v.status === filter || (filter === 'Suspended' && v.status === 'Approved' && !v.isActive));
  const decide = (id,status) => { try { updateDemoState(currentState => updateVendorApproval(currentState,id,status)); setMessage(`Vendor ${status.toLowerCase()}.`); } catch(e) { setMessage(e.message); } };
  const toggle = id => { try { updateDemoState(currentState => toggleVendorActive(currentState,id)); setMessage('Vendor status updated.'); } catch(e) { setMessage(e.message); } };
  return <DemoAdminPage active="vendors" eyebrow="SELLER ACCOUNTS" title="Vendor management" description="Review vendor applications and manage approved seller accounts.">
    <div className="demo-admin-toolbar"><div className="demo-admin-filter">{['All','Pending','Approved','Rejected','Suspended'].map(x=><button key={x} className={filter===x?'active':''} onClick={()=>setFilter(x)}>{x}</button>)}</div></div>
    {message && <p className="demo-admin-message" role="status">{message}</p>}
    <div className="demo-admin-table-wrap"><table className="demo-admin-table"><thead><tr><th>Business</th><th>Owner</th><th>Email</th><th>Joined</th><th>Approval</th><th>Account</th><th>Actions</th></tr></thead><tbody>
      {filtered.map(v=><tr key={v.vendorId}><td><strong>{v.businessName}</strong><small>Vendor #{v.vendorId}</small></td><td>{v.ownerName}</td><td>{v.email}</td><td>{dateLabel(v.joinedAt)}</td><td><span className={`demo-admin-pill ${v.status.toLowerCase()}`}>{v.status}</span></td><td>{v.status==='Approved'?(v.isActive?'Active':'Suspended'):'—'}</td><td><div className="demo-admin-row-actions">{v.status==='Pending'&&<><button onClick={()=>decide(v.vendorId,'Approved')}>Approve</button><button className="danger" onClick={()=>decide(v.vendorId,'Rejected')}>Reject</button></>}{v.status==='Approved'&&<button onClick={()=>toggle(v.vendorId)}>{v.isActive?'Suspend':'Activate'}</button>}{v.status==='Rejected'&&<button onClick={()=>decide(v.vendorId,'Approved')}>Approve</button>}</div></td></tr>)}
    </tbody></table></div>
  </DemoAdminPage>;
}

export function DemoAdminProducts() {
  const { demoState, updateDemoState } = useAdminState();
  const [filter, setFilter] = useState('Pending');
  const [message, setMessage] = useState('');
  const products = demoState.products
    .map(product => ({ ...product, moderationStatus: product.moderationStatus || 'Approved' }))
    .filter(product => filter === 'All' || product.moderationStatus === filter)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  const decide = (productId, decision) => {
    let reason = '';
    if (decision === 'Rejected') {
      reason = window.prompt('Enter a reason for rejecting this product:') || '';
      if (!reason.trim()) {
        setMessage('A rejection reason is required. No changes were made.');
        return;
      }
    }
    try {
      updateDemoState(currentState => moderateAdminProduct(currentState, productId, decision, reason));
      setMessage(`Product ${decision.toLowerCase()}.`);
    } catch (error) {
      setMessage(error.message);
    }
  };

  return <DemoAdminPage active="products" eyebrow="PRODUCT LISTING REVIEW" title="Product moderation" description="Review vendor submissions before they become visible in the public marketplace.">
    <div className="demo-admin-filter">{['Pending','Approved','Rejected','All'].map(value => <button key={value} className={filter === value ? 'active' : ''} onClick={() => setFilter(value)}>{value}</button>)}</div>
    {message && <p className="demo-admin-message" role="status">{message}</p>}
    {products.length === 0 ? <div className="demo-admin-empty">No products match this filter.</div> :
      <div className="demo-admin-table-wrap"><table className="demo-admin-table"><thead><tr><th>Product</th><th>Vendor</th><th>Category</th><th>Price</th><th>Stock</th><th>Moderation</th><th>Reason</th><th>Actions</th></tr></thead><tbody>
        {products.map(product => <tr key={product.productId}>
          <td><strong>{product.productName}</strong><small>#{product.productId}</small></td>
          <td>{product.businessName}</td><td>{product.categoryName}</td><td>{money(product.price)}</td><td>{product.stockQuantity}</td>
          <td><span className={`demo-admin-pill ${product.moderationStatus.toLowerCase()}`}>{product.moderationStatus}</span></td>
          <td>{product.moderationReason || '—'}</td>
          <td><div className="demo-admin-row-actions">{product.moderationStatus === 'Pending' && <><button onClick={() => decide(product.productId, 'Approved')}>Approve</button><button className="danger" onClick={() => decide(product.productId, 'Rejected')}>Reject</button></>}</div></td>
        </tr>)}
      </tbody></table></div>}
  </DemoAdminPage>;
}

const emptyCategory = { categoryName: '', description: '', parentCategoryId: '', imageUrl: '' };

export function DemoAdminCategories() {
  const { demoState, updateDemoState } = useAdminState();
  const [form, setForm] = useState(emptyCategory);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [showInactive, setShowInactive] = useState(false);

  const allCategories = demoState.categories;
  const categories = allCategories.filter(category => showInactive || category.isActive);

  const getDescendantIds = categoryId => {
    const descendants = new Set();
    const pending = [Number(categoryId)];

    while (pending.length) {
      const currentId = pending.pop();
      allCategories
        .filter(category => Number(category.parentCategoryId) === currentId && !descendants.has(category.categoryId))
        .forEach(category => {
          descendants.add(category.categoryId);
          pending.push(category.categoryId);
        });
    }

    return descendants;
  };

  const excludedParentIds = editing === null
    ? new Set()
    : new Set([Number(editing), ...getDescendantIds(editing)]);
  const parentOptions = allCategories.filter(category =>
    category.isActive && !excludedParentIds.has(category.categoryId)
  );

  const openAdd = () => {
    setEditing(null);
    setForm(emptyCategory);
    setError('');
    setShowForm(true);
  };

  const openEdit = category => {
    setEditing(category.categoryId);
    setForm({
      categoryName: category.categoryName,
      description: category.description || '',
      parentCategoryId: category.parentCategoryId ?? '',
      imageUrl: category.imageUrl || ''
    });
    setError('');
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditing(null);
    setForm(emptyCategory);
    setError('');
  };

  const submit = event => {
    event.preventDefault();
    try {
      updateDemoState(currentState => saveAdminCategory(currentState, form, editing));
      closeForm();
    } catch (submitError) {
      setError(submitError.message);
    }
  };

  const toggle = categoryId => {
    try {
      updateDemoState(currentState => toggleCategoryActive(currentState, categoryId));
      setError('');
    } catch (toggleError) {
      setError(toggleError.message);
    }
  };

  const getParentName = parentId =>
    parentId == null ? '—' : allCategories.find(category => category.categoryId === Number(parentId))?.categoryName || '—';

  return <DemoAdminPage active="categories" eyebrow="CATALOGUE STRUCTURE" title="Category management" description="Create and maintain categories used by customer product browsing and vendor listings.">
    <div className="demo-admin-toolbar">
      <button className="demo-admin-primary" onClick={openAdd}>+ Add category</button>
      <button onClick={() => setShowInactive(value => !value)}>{showInactive ? 'Show active only' : 'Show inactive too'}</button>
    </div>
    {error && <p className="demo-admin-error" role="alert">{error}</p>}
    {showForm && <form className="demo-admin-form" onSubmit={submit}>
      <div className="demo-admin-form-heading">
        <h2>{editing ? 'Edit category' : 'New category'}</h2>
        <button type="button" onClick={closeForm}>Close</button>
      </div>
      <label>Category name
        <input required maxLength="100" value={form.categoryName} onChange={event => setForm({ ...form, categoryName: event.target.value })} />
      </label>
      <label>Description
        <textarea rows="3" maxLength="500" value={form.description} onChange={event => setForm({ ...form, description: event.target.value })} />
      </label>
      <label>Parent category
        <select value={form.parentCategoryId ?? ''} onChange={event => setForm({ ...form, parentCategoryId: event.target.value })}>
          <option value="">No parent category</option>
          {parentOptions.map(category => <option key={category.categoryId} value={category.categoryId}>{category.categoryName}</option>)}
        </select>
      </label>
      <label>Image URL
        <input type="text" maxLength="255" value={form.imageUrl} onChange={event => setForm({ ...form, imageUrl: event.target.value })} placeholder="https://example.com/category.jpg" />
      </label>
      <div className="demo-admin-form-actions">
        <button className="demo-admin-primary" type="submit">Save category</button>
        <button type="button" onClick={closeForm}>Cancel</button>
      </div>
    </form>}
    {categories.length === 0
      ? <p className="demo-admin-empty">No categories match this filter.</p>
      : <div className="demo-admin-table-wrap">
        <table className="demo-admin-table">
          <thead><tr><th>Category</th><th>Parent category</th><th>Description</th><th>Active products</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>{categories.map(category => <tr key={category.categoryId}>
            <td><strong>{category.categoryName}</strong></td>
            <td>{getParentName(category.parentCategoryId)}</td>
            <td>{category.description || '—'}</td>
            <td>{demoState.products.filter(product => product.categoryId === category.categoryId && product.isActive).length}</td>
            <td><span className={`demo-admin-pill ${category.isActive ? 'approved' : 'rejected'}`}>{category.isActive ? 'Active' : 'Inactive'}</span></td>
            <td><div className="demo-admin-row-actions">
              <button onClick={() => openEdit(category)}>Edit</button>
              <button onClick={() => toggle(category.categoryId)}>{category.isActive ? 'Deactivate' : 'Activate'}</button>
            </div></td>
          </tr>)}</tbody>
        </table>
      </div>}
  </DemoAdminPage>;
}

export function DemoAdminOrders() {
  const {demoState,updateDemoState}=useAdminState();
  const [filter,setFilter]=useState('All');
  const [selected,setSelected]=useState(null);
  const [message,setMessage]=useState('');
  const orders=demoState.orders.filter(o=>filter==='All'||o.orderStatus===filter).slice().sort((a,b)=>new Date(b.orderDate)-new Date(a.orderDate));
  const change=(id,status)=>{try{updateDemoState(currentState => updateAdminOrderStatus(currentState,id,status));setSelected(null);setMessage('Order status updated.');}catch(e){setMessage(e.message);}};
  return <DemoAdminPage active="orders" eyebrow="MARKETPLACE FULFILMENT" title="Order management" description="View all marketplace orders and update their overall status.">
    <div className="demo-admin-filter">{['All','Pending','Processing','Shipped','Delivered','Cancelled'].map(x=><button key={x} className={filter===x?'active':''} onClick={()=>setFilter(x)}>{x}</button>)}</div>
    {message&&<p className="demo-admin-message" role="status">{message}</p>}
    <div className="demo-admin-table-wrap"><table className="demo-admin-table"><thead><tr><th>Order</th><th>Customer</th><th>Date</th><th>Items</th><th>Total</th><th>Status</th><th>Payment</th><th>Action</th></tr></thead><tbody>{orders.map(o=><tr key={o.orderId}><td>#{o.orderId}</td><td>{o.customerName}</td><td>{dateLabel(o.orderDate)}</td><td>{o.items?.length||0}</td><td>{money(o.totalAmount)}</td><td><span className="demo-admin-pill">{o.orderStatus}</span></td><td>{o.paymentStatus}</td><td><button onClick={()=>setSelected(o)}>Manage</button></td></tr>)}</tbody></table></div>
    {selected&&<div className="demo-admin-modal-backdrop" onClick={()=>setSelected(null)}><section className="demo-admin-modal" role="dialog" aria-modal="true" aria-labelledby="demo-admin-order-dialog-title" tabIndex={-1} onKeyDown={e=>{if(e.key==='Escape')setSelected(null);}} onClick={e=>e.stopPropagation()}><div className="demo-admin-form-heading"><h2 id="demo-admin-order-dialog-title">Order #{selected.orderId}</h2><button type="button" aria-label="Close order details" onClick={()=>setSelected(null)}>×</button></div><p><strong>Customer:</strong> {selected.customerName}</p><p><strong>Date:</strong> {dateLabel(selected.orderDate)}</p><h3>Items</h3>{selected.items?.map(item=><p key={item.orderItemId}>{item.productName} · {item.quantity} × {money(item.unitPrice)} · {money(item.itemTotal)}</p>)}<p><strong>Order total:</strong> {money(selected.totalAmount)}</p><label>Update order status<select defaultValue={selected.orderStatus} onChange={e=>setSelected({...selected,nextStatus:e.target.value})}>{['Pending','Processing','Shipped','Delivered','Cancelled'].map(x=><option key={x}>{x}</option>)}</select></label><div className="demo-admin-form-actions"><button className="demo-admin-primary" onClick={()=>change(selected.orderId,selected.nextStatus||selected.orderStatus)}>Save status</button><button onClick={()=>setSelected(null)}>Close</button></div></section></div>}
  </DemoAdminPage>;
}



export function DemoAdminDisputes() {
  const {demoState,updateDemoState}=useAdminState();
  const [selected,setSelected]=useState(null);
  const [notes,setNotes]=useState('');
  const [status,setStatus]=useState('Resolved');
  const [error,setError]=useState('');
  const [filter,setFilter]=useState('All');
  const disputes=demoState.disputes.filter(d=>filter==='All'||d.status===filter);
  const open=d=>{setSelected(d);setNotes(d.adminNotes||'');setStatus(d.status==='Open'?'Under Review':d.status);setError('');};
  const save=()=>{try{updateDemoState(currentState => updateAdminDispute(currentState,selected.disputeId,status,notes));setSelected(null);setError('');}catch(e){setError(e.message);}};
  return <DemoAdminPage active="disputes" eyebrow="CUSTOMER & SELLER SUPPORT" title="Dispute management" description="Review reported order issues and record an administrative decision.">
    <div className="demo-admin-filter">{['All','Open','Under Review','Resolved','Rejected'].map(x=><button key={x} type="button" className={filter===x?'active':''} aria-pressed={filter===x} onClick={()=>setFilter(x)}>{x} <span>({x==='All'?demoState.disputes.length:demoState.disputes.filter(item=>item.status===x).length})</span></button>)}</div>
    {error&&<p className="demo-admin-error">{error}</p>}
    {disputes.length ? <div className="demo-admin-table-wrap"><table className="demo-admin-table"><thead><tr><th>Dispute</th><th>Order</th><th>Customer</th><th>Reason</th><th>Status</th><th>Date</th><th>Action</th></tr></thead><tbody>{disputes.map(d=>{const customer=demoState.customers.find(c=>c.userId===d.customerId);return <tr key={d.disputeId}><td>#{d.disputeId}</td><td>#{d.orderId}</td><td>{customer?.name||'Demo user'}</td><td>{d.reason}</td><td><span className="demo-admin-pill">{d.status}</span></td><td>{dateLabel(d.createdAt)}</td><td><button onClick={()=>open(d)}>Review</button></td></tr>;})}</tbody></table></div> : <p className="demo-admin-empty">No disputes match this filter.</p>}
    {selected&&<div className="demo-admin-modal-backdrop" onClick={()=>setSelected(null)}><section className="demo-admin-modal" role="dialog" aria-modal="true" aria-labelledby="demo-admin-dispute-dialog-title" tabIndex={-1} onKeyDown={e=>{if(e.key==='Escape')setSelected(null);}} onClick={e=>e.stopPropagation()}><div className="demo-admin-form-heading"><h2 id="demo-admin-dispute-dialog-title">Dispute #{selected.disputeId}</h2><button type="button" aria-label="Close dispute details" onClick={()=>setSelected(null)}>×</button></div><p><strong>Order:</strong> #{selected.orderId}</p><p><strong>Reason:</strong> {selected.reason}</p><label>Decision<select value={status} onChange={e=>setStatus(e.target.value)}><option>Under Review</option><option>Resolved</option><option>Rejected</option></select></label><label>Admin notes<textarea rows="4" value={notes} onChange={e=>setNotes(e.target.value)} placeholder="Record the decision and reasoning."/></label><div className="demo-admin-form-actions"><button className="demo-admin-primary" onClick={save}>Save decision</button><button onClick={()=>setSelected(null)}>Cancel</button></div></section></div>}
  </DemoAdminPage>;
}


export function DemoAdminReports() {
  const {demoState}=useAdminState();
  const dateBounds = useMemo(() => {
    const dates = (demoState.orders || []).map(order => String(order.orderDate || '').slice(0, 10)).filter(value => /^\d{4}-\d{2}-\d{2}$/.test(value)).sort();
    return { from: dates[0] || '2026-01-01', to: dates[dates.length - 1] || '2026-12-31' };
  }, [demoState.orders]);
  const [grouping,setGrouping]=useState('monthly');
  const [fromDate,setFromDate]=useState(dateBounds.from);
  const [toDate,setToDate]=useState(dateBounds.to);
  const report=useMemo(()=>getAdminReport(demoState,fromDate,toDate,grouping),[demoState,fromDate,toDate,grouping]);
  const topProducts=getAdminTopProducts(demoState);
  const topVendors=getAdminTopVendors(demoState);
  const overview=getAdminOverview(demoState);
  const max=Math.max(1,...report.map(row=>row.totalRevenue));
  const exportCsv=()=>{
    const rows=[['Period','Orders','Revenue','Subtotal','Shipping','Tax','Average order value'],...report.map(r=>[r.period,r.totalOrders,r.totalRevenue,r.totalSubTotal,r.totalShipping,r.totalTax,r.averageOrderValue])];
    const csv=rows.map(row=>row.map(value=>`"${String(value).replace(/"/g,'""')}"`).join(',')).join('\n');
    const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8;'}));
    const link=document.createElement('a');link.href=url;link.download='sellpoint_demo_sales_report.csv';link.click();URL.revokeObjectURL(url);
  };
  return <DemoAdminPage active="reports" eyebrow="MARKETPLACE PERFORMANCE" title="Reports & analytics" description="Explore sales activity and marketplace performance using the current demo dataset.">
    <StatCards items={[['Total sales',money(overview.totalRevenue),'Excludes cancelled and refunded orders'],['Total orders',overview.totalOrders,'All demo orders'],['Active vendors',demoState.vendors.filter(v=>v.status==='Approved'&&v.isActive).length,'Approved and active'],['Active products',overview.activeProducts,'Visible catalogue products']]}/>
    <div className="demo-admin-report-toolbar"><div className="demo-admin-filter">{[['daily','Daily'],['monthly','Monthly'],['yearly','Yearly']].map(([key,label])=><button key={key} className={grouping===key?'active':''} onClick={()=>setGrouping(key)}>{label}</button>)}</div><label>From <input type="date" value={fromDate} onChange={e=>setFromDate(e.target.value)}/></label><label>To <input type="date" value={toDate} onChange={e=>setToDate(e.target.value)}/></label><button onClick={exportCsv} disabled={fromDate>toDate || report.length===0}>Export CSV</button><button onClick={()=>window.print()}>Print</button></div>
    {fromDate>toDate&&<p className="demo-admin-error">The start date must be earlier than or equal to the end date.</p>}
    <section className="demo-admin-report-card"><h2>Sales by {grouping === 'daily'?'day':grouping==='yearly'?'year':'month'}</h2>{report.length===0||fromDate>toDate?<p>No sales records for this date range.</p>:<div className="demo-admin-chart">{report.map(row=><div key={row.period}><strong>{money(row.totalRevenue)}</strong><span style={{height:`${Math.max(8,row.totalRevenue/max*170)}px`}}/><small>{row.period}</small></div>)}</div>}</section>
    <div className="demo-admin-report-columns"><section className="demo-admin-report-card"><h2>Top products</h2>{topProducts.length ? topProducts.map(p=><p key={p.productId}><strong>{p.productName}</strong><span>{p.unitsSold} sold · {money(p.revenue)}</span></p>) : <p className="demo-admin-empty">No product sales in the demo data.</p>}</section><section className="demo-admin-report-card"><h2>Top vendors</h2>{topVendors.length ? topVendors.map(v=><p key={v.vendorId}><strong>{v.businessName}</strong><span>{v.unitsSold} sold · {money(v.revenue)}</span></p>) : <p className="demo-admin-empty">No vendor sales in the demo data.</p>}</section></div>
    <section className="demo-admin-report-card"><h2>Sales report details</h2><div className="demo-admin-table-wrap"><table className="demo-admin-table"><thead><tr><th>Period</th><th>Orders</th><th>Revenue</th><th>Subtotal</th><th>Shipping</th><th>Average order</th></tr></thead><tbody>{report.map(r=><tr key={r.period}><td>{r.period}</td><td>{r.totalOrders}</td><td>{money(r.totalRevenue)}</td><td>{money(r.totalSubTotal)}</td><td>{money(r.totalShipping)}</td><td>{money(r.averageOrderValue)}</td></tr>)}</tbody></table></div></section>
  </DemoAdminPage>;
}
