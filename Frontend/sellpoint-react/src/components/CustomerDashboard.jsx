import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import CustomerHeader from './CustomerHeader';
import CustomerFooter from './CustomerFooter';
import CustomerDashboardView from './CustomerDashboardView';

function CustomerDashboard() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchCustomerData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get('/orders');
      const data = Array.isArray(response.data) ? response.data : [];
      setOrders([...data].sort((a, b) => new Date(b.orderDate) - new Date(a.orderDate)));
    } catch {
      setError('We could not load your orders. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!localStorage.getItem('token')) {
      navigate('/login', { replace: true });
      return;
    }
    if (localStorage.getItem('userType') !== 'Customer') {
      navigate('/dashboard', { replace: true });
      return;
    }
    fetchCustomerData();
  }, [navigate, fetchCustomerData]);

  const deliveredOrders = orders.filter(order => order.orderStatus === 'Delivered');
  const signOut = () => {
    localStorage.clear();
    navigate('/login', { replace: true });
  };
  const stats = {
    totalOrders: orders.length,
    pendingOrders: orders.filter(order => ['Pending', 'Confirmed'].includes(order.orderStatus)).length,
    deliveredOrders: deliveredOrders.length,
    totalSpent: deliveredOrders.reduce((sum, order) => sum + Number(order.totalAmount || 0), 0)
  };

  return <CustomerDashboardView
    displayName={localStorage.getItem('username') || 'Customer'}
    email={localStorage.getItem('userEmail') || ''}
    stats={stats}
    recentOrders={orders.slice(0, 5)}
    loading={loading}
    error={error}
    onRetry={fetchCustomerData}
    header={<CustomerHeader accountTools={<button type="button" onClick={signOut} style={{ width: '100%', padding: '9px 10px', border: 0, borderRadius: 7, background: 'transparent', color: 'var(--sp-text)', textAlign: 'left', cursor: 'pointer' }}>Sign out</button>} />}
    footer={<CustomerFooter />}
  />;
}

export default CustomerDashboard;
