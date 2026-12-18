import React, { useMemo, useState } from 'react';
import { useDemo } from '../../../../../demo/DemoProvider';
import { updateAdminOrderStatus } from '../../../../../demo/demoAdminService';
import DemoAdminPage from '../../../components/DemoAdminPage';
import AdminOrdersView, { ORDER_FILTERS } from '../../views/AdminOrdersView';

export default function DemoAdminOrders() {
  const { demoState, updateDemoState } = useDemo();
  const [filter, setFilter] = useState('All');
  const [selectedId, setSelectedId] = useState(null);
  const [message, setMessage] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const orders = useMemo(() => demoState.orders.map(order => ({
    ...order,
    itemCount: order.itemCount ?? order.items?.length ?? 0,
    hasDispute: demoState.disputes.some(dispute => Number(dispute.orderId) === Number(order.orderId) && ['Pending', 'Open', 'Under Review'].includes(dispute.status))
  })).filter(order => filter === 'All' || (order.orderStatus === 'Processing' ? 'Confirmed' : order.orderStatus) === filter)
    .sort((a, b) => new Date(b.orderDate) - new Date(a.orderDate)), [demoState.orders, demoState.disputes, filter]);
  const detail = demoState.orders.find(order => Number(order.orderId) === Number(selectedId)) || null;

  const updateStatus = async (orderId, status) => {
    setActionLoading(true);
    setMessage('');
    try {
      updateDemoState(current => updateAdminOrderStatus(current, orderId, status));
      setSelectedId(null);
      setMessage('Order status updated.');
    } finally {
      setActionLoading(false);
    }
  };

  return <DemoAdminPage active="orders">
    <AdminOrdersView
      orders={orders} filter={filter} message={message} detail={detail}
      actionLoading={actionLoading} canManageStatus
      onFilterChange={value => { if (ORDER_FILTERS.includes(value)) setFilter(value); }}
      onViewOrder={setSelectedId} onCloseDetail={() => setSelectedId(null)}
      onUpdateStatus={updateStatus}
    />
  </DemoAdminPage>;
}
