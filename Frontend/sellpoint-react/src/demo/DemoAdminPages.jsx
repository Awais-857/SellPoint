import React, { useState } from 'react';
import { useDemo } from './DemoProvider';
import { getAdminOverview, moderateAdminProduct } from './demoAdminService';
import './demoAdmin.css';
import { DemoDashboardChrome } from './DemoDashboardChrome';
import DemoAdminPage from '../features/admin/components/DemoAdminPage';
import AdminFilterTabs from '../features/admin/components/AdminFilterTabs';
import AdminDashboardView from '../components/AdminDashboardView';

const money = value => `$${Number(value || 0).toFixed(2)}`;

function AdminHeader({ active }) {
  return <DemoDashboardChrome role="admin" active={active} />;
}

function useAdminState() {
  const { demoState, updateDemoState, session } = useDemo();
  return { demoState, updateDemoState, session };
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

export function DemoAdminProducts() {
  const { demoState, updateDemoState } = useAdminState();
  const [filter, setFilter] = useState('Pending');
  const [message, setMessage] = useState('');
  const allProducts = demoState.products
    .map(product => ({ ...product, moderationStatus: product.moderationStatus || 'Approved' }))
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const products = allProducts.filter(product => filter === 'All' || product.moderationStatus === filter);
  const productFilters = ['Pending', 'Approved', 'Rejected', 'All'].map(value => ({ value, label: value, count: value === 'All' ? allProducts.length : allProducts.filter(product => product.moderationStatus === value).length }));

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
    <AdminFilterTabs ariaLabel="Product moderation filters" filters={productFilters} selectedValue={filter} onChange={setFilter} className="admin-product-filters" />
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
