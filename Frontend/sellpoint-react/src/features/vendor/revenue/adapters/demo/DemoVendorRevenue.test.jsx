import React from 'react';
import { describe, expect, test, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { getVendorRevenue } from '../../../../../demo/demoVendorService';
import DemoVendorRevenue from './DemoVendorRevenue';

vi.mock('../../../../../demo/DemoProvider', () => ({
  useDemo: () => ({ session: { vendorId: 3 }, demoState: { sample: true } })
}));
vi.mock('../../../../../demo/DemoDashboardChrome', () => ({ DemoDashboardChrome: () => <header>Demo vendor navigation</header> }));

vi.mock('../../../../../demo/demoVendorService', () => ({
  getVendorRevenue: vi.fn((_state, _vendorId, period) => ({
    summary: { totalSales: 60, monthlySales: 20, pendingPayments: 5, totalOrders: 2, averageOrderValue: 30, pendingOrders: 1, shippedOrders: 1, deliveredOrders: 0 },
    transactions: [{ orderId: 9, customerName: 'Demo customer', orderDate: '2026-12-02', amount: 20, orderStatus: 'Pending', paymentStatus: 'Pending', productName: 'Demo item', quantity: 1 }],
    chartData: [{ period: period === 'yearly' ? '2026' : 'Dec', totalRevenue: 20 }]
  }))
}));

describe('DemoVendorRevenue', () => {
  test('uses local demo revenue data and supports the period selector', async () => {
    const { container } = render(<MemoryRouter><DemoVendorRevenue /></MemoryRouter>);
    expect(container.querySelector('.vendor-dashboard-page')).toBeInTheDocument();
    expect(screen.getByText('Demo vendor navigation')).toBeInTheDocument();
    expect(screen.getByText("Calculated from fictional orders and your store's order items.")).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Monthly sales' })).toBeInTheDocument();
    expect(screen.getByText('Excludes cancelled/refunded orders')).toBeInTheDocument();
    expect(screen.getByText('Based on eligible revenue orders')).toBeInTheDocument();
    expect(await screen.findByText('Demo customer')).toBeInTheDocument();
    expect(getVendorRevenue).toHaveBeenCalledWith({ sample: true }, 3, 'monthly');
    fireEvent.click(screen.getByRole('button', { name: 'Yearly' }));
    await waitFor(() => expect(getVendorRevenue).toHaveBeenLastCalledWith({ sample: true }, 3, 'yearly'));
  });
});
