import React from 'react';
import { useDemo } from './DemoProvider';
import { getVendorOrders, getVendorProducts, getVendorRevenue } from './demoVendorService';
import { DemoDashboardChrome } from './DemoDashboardChrome';
import VendorDashboardView from '../components/VendorDashboardView';

const moneyStats = (demoState, vendorId) => {
  const products = getVendorProducts(demoState, vendorId);
  const orders = getVendorOrders(demoState, vendorId);
  const revenue = getVendorRevenue(demoState, vendorId);
  return {
    totalProducts: products.length,
    activeProducts: products.filter(product => product.isActive).length,
    totalOrders: orders.length,
    totalSales: revenue.summary.totalSales,
    pendingPayments: revenue.summary.pendingPayments
  };
};

export function DemoVendorDashboard() {
  const { session, demoState } = useDemo();
  const vendor = demoState.vendors.find(item => item.vendorId === session?.vendorId);
  if (!vendor) {
    return <VendorDashboardView displayName="Vendor" status="Unavailable" statusMessage="The vendor profile for this demo session could not be found." loading={false} />;
  }

  const status = vendor.status === 'Approved' && !vendor.isActive ? 'Suspended' : vendor.status;
  const statusMessage = status === 'Pending'
    ? 'Your vendor application is awaiting admin approval. Product management and public listings are unavailable until it is approved.'
    : status === 'Rejected'
      ? (vendor.rejectionReason || 'Your vendor application was rejected. Please review your application details.')
      : status === 'Suspended'
        ? 'This vendor account is suspended. Its public store and product listings are hidden.'
        : '';

  return <VendorDashboardView
    displayName={vendor.ownerName}
    businessName={vendor.businessName}
    status={status}
    statusMessage={statusMessage}
    storeInfo={[
      { label: 'Business name', value: vendor.businessName },
      { label: 'Business email', value: vendor.email },
      { label: 'Joined', value: vendor.joinedAt ? new Date(vendor.joinedAt).toLocaleDateString() : '—' }
    ]}
    stats={moneyStats(demoState, vendor.vendorId)}
    header={<DemoDashboardChrome role="vendor" active="dashboard" />}
  />;
}
