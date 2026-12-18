import React, { useMemo, useState } from 'react';
import { useDemo } from '../../../../../demo/DemoProvider';
import { DemoDashboardChrome } from '../../../../../demo/DemoDashboardChrome';
import { getVendorOrders, updateVendorOrderItemStatus } from '../../../../../demo/demoVendorService';
import VendorOrdersView from '../../views/VendorOrdersView';

const STATUS_OPTIONS = ['Pending', 'Confirmed', 'Shipped', 'Delivered'];

export default function DemoVendorOrders() {
  const { session, demoState, updateDemoState } = useDemo();
  const [filter, setFilter] = useState('All');
  const [error, setError] = useState('');
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const orders = useMemo(() => getVendorOrders(demoState, session?.vendorId).map(order => ({
    ...order,
    vendorSubtotal: order.vendorSubtotal,
    items: order.vendorItems.map(item => ({
      ...item,
      totalPrice: item.itemTotal,
      itemStatus: item.itemStatus || order.orderStatus || 'Pending'
    }))
  })), [demoState, session?.vendorId]);

  const updateStatus = (orderItemId, status) => {
    setUpdatingStatus(true);
    try {
      updateDemoState(current => updateVendorOrderItemStatus(current, session?.vendorId, orderItemId, status));
      setError('');
    } catch (err) {
      setError(err.message || 'Could not update this order item.');
    } finally {
      setUpdatingStatus(false);
    }
  };

  return <div className="vendor-dashboard-page">
    <DemoDashboardChrome role="vendor" active="orders" />
    <VendorOrdersView orders={orders} loading={false} error={error} filter={filter}
      statusOptions={STATUS_OPTIONS} filterOptions={['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled']} onFilterChange={setFilter}
      onRetry={() => {}} onUpdateStatus={updateStatus} updatingStatus={updatingStatus} />
  </div>;
}
