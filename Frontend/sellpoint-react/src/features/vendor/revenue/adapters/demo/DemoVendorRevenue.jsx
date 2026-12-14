import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDemo } from '../../../../../demo/DemoProvider';
import { getVendorRevenue } from '../../../../../demo/demoVendorService';
import { DemoDashboardChrome } from '../../../../../demo/DemoDashboardChrome';
import VendorRevenueView from '../../views/VendorRevenueView';

export default function DemoVendorRevenue() {
  const navigate = useNavigate();
  const { session, demoState } = useDemo();
  const [period, setPeriod] = useState('monthly');
  const revenue = useMemo(
    () => getVendorRevenue(demoState, session?.vendorId, period),
    [demoState, session?.vendorId, period]
  );

  const transactions = revenue.transactions.map(item => ({
    ...item,
    totalAmount: item.amount
  }));

  return <div className="vendor-dashboard-page">
    <DemoDashboardChrome role="vendor" active="revenue" />
    <VendorRevenueView
      loading={false}
      error=""
      description="Calculated from fictional orders and your store's order items."
      chartTitle={period === 'monthly' ? 'Monthly sales' : 'Yearly sales'}
      summaryCardNotes={{
        totalSales: 'Excludes cancelled/refunded orders',
        averageOrderValue: 'Based on eligible revenue orders',
        pendingPayments: 'Awaiting payment in demo records'
      }}
      summary={revenue.summary}
      transactions={transactions}
      chartData={revenue.chartData.map(item => ({ label: item.period, totalRevenue: item.totalRevenue }))}
      period={period}
      onPeriodChange={setPeriod}
      onRetry={() => {}}
      onViewOrders={() => navigate('/vendor/orders')}
      onManageProducts={() => navigate('/vendor/products')}
      onPrint={() => window.print()}
    />
  </div>;
}
