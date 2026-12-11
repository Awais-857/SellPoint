import React, { useMemo } from 'react';
import CustomerHeader from '../components/CustomerHeader';
import CustomerFooter from '../components/CustomerFooter';
import CustomerDashboardView from '../components/CustomerDashboardView';
import { useDemo } from './DemoProvider';
import DemoCustomerHeader from './DemoCustomerHeader';

export function DemoCustomerDashboard() {
  const { session, demoState } = useDemo();
  const orders = useMemo(() => demoState.orders
    .filter(order => order.customerId === session.userId)
    .sort((a, b) => new Date(b.orderDate) - new Date(a.orderDate)), [demoState.orders, session.userId]);
  const deliveredOrders = orders.filter(order => order.orderStatus === 'Delivered');
  const stats = {
    totalOrders: orders.length,
    pendingOrders: orders.filter(order => ['Pending', 'Confirmed'].includes(order.orderStatus)).length,
    deliveredOrders: deliveredOrders.length,
    totalSpent: deliveredOrders.reduce((sum, order) => sum + Number(order.totalAmount || 0), 0)
  };

  return <CustomerDashboardView
    displayName={session.displayName}
    email={session.email}
    stats={stats}
    recentOrders={orders.slice(0, 5)}
    header={<DemoCustomerHeader />}
    footer={<CustomerFooter />}
  />;
}

export default DemoCustomerDashboard;
