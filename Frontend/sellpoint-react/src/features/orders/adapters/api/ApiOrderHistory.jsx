import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../../../services/api';
import CustomerHeader from '../../../../components/CustomerHeader';
import CustomerFooter from '../../../../components/CustomerFooter';
import CustomerAccountLayout from '../../../../components/CustomerAccountLayout';
import CustomerPageLayout from '../../../../components/CustomerPageLayout';
import CustomerPageHeading from '../../../../components/CustomerPageHeading';
import CustomerOrderHistoryView from '../../views/CustomerOrderHistoryView';

export default function OrderHistory() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get('/orders');
      setOrders(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error('Failed to fetch orders', err);
      setError('Failed to load order history. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!localStorage.getItem('token')) {
      navigate('/login');
      return;
    }
    fetchOrders();
  }, [navigate, fetchOrders]);

  const cancelOrder = async orderId => {
    if (!window.confirm('Are you sure you want to cancel this order?')) return;
    try {
      await api.put(`/orders/${orderId}/cancel`);
      await fetchOrders();
      alert('Order cancelled successfully');
    } catch (err) {
      console.error('Failed to cancel order', err);
      alert('Failed to cancel order. Please try again.');
    }
  };

  const reorder = async orderId => {
    try {
      const response = await api.post(`/orders/${orderId}/reorder`);
      if (response.data.success) navigate('/cart');
    } catch (err) {
      console.error('Failed to reorder', err);
      alert('Failed to add items to cart. Please try again.');
    }
  };

  return <CustomerPageLayout header={<CustomerHeader />} footer={<CustomerFooter />}>
    <CustomerPageHeading eyebrow="CUSTOMER ACCOUNT" title="My orders" description="Review your purchases, check their status, or open an order for more information." />
    <CustomerAccountLayout active="orders" navItems={[{ id: 'orders', label: 'Orders', path: '/order-history' }]}>
        <CustomerOrderHistoryView
          orders={orders}
          loading={loading}
          error={error}
          filterStatus={filterStatus}
          onFilterChange={setFilterStatus}
          onRetry={fetchOrders}
          onShop={() => navigate('/products')}
          onViewOrder={id => navigate(`/order-detail/${id}`)}
          onTrackOrder={id => navigate(`/order-tracking/${id}`)}
          onReorder={reorder}
          onCancelOrder={cancelOrder}
        />
    </CustomerAccountLayout>
  </CustomerPageLayout>;
}
