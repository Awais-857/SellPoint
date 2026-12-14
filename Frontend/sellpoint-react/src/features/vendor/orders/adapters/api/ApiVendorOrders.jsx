import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../../../../services/api';
import DashboardShell from '../../../../../components/DashboardShell';
import VendorOrdersView from '../../views/VendorOrdersView';

const STATUS_OPTIONS = ['Pending', 'Confirmed', 'Shipped', 'Delivered'];

export default function ApiVendorOrders() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('All');
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [loadingDetails, setLoadingDetails] = useState(false);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get('/vendor/orders');
      const mappedOrders = Array.isArray(response.data) ? response.data.map(order => ({
        ...order,
        vendorSubtotal: order.totalAmount,
        items: Array.isArray(order.items) ? order.items : []
      })) : [];
      setOrders(mappedOrders);
      return mappedOrders;
    } catch (err) {
      console.error('Failed to fetch vendor orders', err);
      setError('We could not load your orders. Please try again.');
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadOrders(); }, [loadOrders]);

  const updateStatus = async (orderItemId, status) => {
    setUpdatingStatus(true);
    try {
      await api.put(`/vendor/orders/${orderItemId}/status`, { status });
      const refreshedOrders = await loadOrders();
      if (selectedOrder) {
        const refreshedOrder = refreshedOrders.find(order => order.orderId === selectedOrder.orderId);
        if (refreshedOrder) await openOrderDetails(refreshedOrder);
      }
    } catch (err) {
      console.error('Failed to update order item status', err);
      setError('We could not update this item status. Please try again.');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const openOrderDetails = async order => {
    setSelectedOrder({ ...order, items: order.items || [] });
    setLoadingDetails(true);
    try {
      const response = await api.get(`/orders/${order.orderId}`);
      const detail = response.data || {};
      setSelectedOrder(current => current?.orderId === order.orderId
        ? { ...current, ...detail, items: order.items || [] } : current);
    } catch (err) {
      console.error('Failed to load order details', err);
      setError('Order details could not be loaded. The order summary is still available.');
    } finally {
      setLoadingDetails(false);
    }
  };

  const signOut = () => { localStorage.clear(); navigate('/login', { replace: true }); };

  return <div className="vendor-dashboard-page">
    <DashboardShell role="vendor" active="orders" navigationItems={[
      { key: 'dashboard', label: 'Overview', path: '/vendor-dashboard', icon: 'layout' },
      { key: 'products', label: 'Products', path: '/vendor/products', icon: 'package' },
      { key: 'orders', label: 'Orders', path: '/vendor/orders', icon: 'orders' },
      { key: 'revenue', label: 'Revenue', path: '/vendor/revenue', icon: 'chart' }
    ]} displayName={localStorage.getItem('username') || 'Vendor'}
      accountEmail={localStorage.getItem('userEmail') || ''} onSignOut={signOut} />
    <VendorOrdersView orders={orders} loading={loading} error={error} filter={filter}
      statusOptions={STATUS_OPTIONS} onFilterChange={setFilter} onRetry={loadOrders}
      onUpdateStatus={updateStatus} updatingStatus={updatingStatus}
      onViewDetails={openOrderDetails} selectedOrder={selectedOrder}
      loadingDetails={loadingDetails} onCloseDetails={() => setSelectedOrder(null)} />
  </div>;
}
