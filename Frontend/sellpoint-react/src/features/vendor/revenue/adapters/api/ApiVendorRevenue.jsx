import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../../../../services/api';
import DashboardShell from '../../../../../components/DashboardShell';
import VendorRevenueView from '../../views/VendorRevenueView';

const emptySummary = {
  totalSales: 0, monthlySales: 0, pendingPayments: 0, totalOrders: 0,
  averageOrderValue: 0, pendingOrders: 0, shippedOrders: 0, deliveredOrders: 0
};

export default function ApiVendorRevenue() {
  const navigate = useNavigate();
  const [period, setPeriod] = useState('monthly');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [summary, setSummary] = useState(emptySummary);
  const [transactions, setTransactions] = useState([]);
  const [chartData, setChartData] = useState([]);

  const loadRevenue = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [summaryResponse, transactionsResponse, chartResponse] = await Promise.all([
        api.get('/vendor/revenue/summary'),
        api.get('/vendor/revenue/transactions', { params: { limit: 10 } }),
        api.get('/vendor/revenue/chart', { params: { period } })
      ]);
      setSummary({ ...emptySummary, ...(summaryResponse.data || {}) });
      setTransactions(Array.isArray(transactionsResponse.data) ? transactionsResponse.data : []);
      setChartData(Array.isArray(chartResponse.data) ? chartResponse.data : []);
    } catch (err) {
      console.error('Failed to fetch revenue data', err);
      setError('We could not load your revenue data. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [period]);

  useEffect(() => { loadRevenue(); }, [loadRevenue]);

  const signOut = () => {
    localStorage.clear();
    navigate('/login', { replace: true });
  };

  return <div className="vendor-dashboard-page">
    <DashboardShell
      role="vendor"
      active="revenue"
      navigationItems={[
        { key: 'dashboard', label: 'Overview', path: '/vendor-dashboard', icon: 'layout' },
        { key: 'products', label: 'Products', path: '/vendor/products', icon: 'package' },
        { key: 'orders', label: 'Orders', path: '/vendor/orders', icon: 'orders' },
        { key: 'revenue', label: 'Revenue', path: '/vendor/revenue', icon: 'chart' }
      ]}
      displayName={localStorage.getItem('username') || 'Vendor'}
      accountEmail={localStorage.getItem('userEmail') || ''}
      onSignOut={signOut}
    />
    <VendorRevenueView
      loading={loading}
      error={error}
      summary={summary}
      chartTitle={period === 'monthly' ? 'Revenue Overview (Last 6 Months)' : 'Revenue Overview (Last 5 Years)'}
      transactions={transactions}
      chartData={chartData}
      period={period}
      onPeriodChange={setPeriod}
      onRetry={loadRevenue}
      onViewOrders={() => navigate('/vendor/orders')}
      onManageProducts={() => navigate('/vendor/products')}
      onPrint={() => window.print()}
    />
  </div>;
}
