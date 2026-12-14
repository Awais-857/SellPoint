import React from 'react';
import { describe, expect, test, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import VendorRevenueView from './VendorRevenueView';

const callbacks = {
  onPeriodChange: vi.fn(), onRetry: vi.fn(), onViewOrders: vi.fn(),
  onManageProducts: vi.fn(), onPrint: vi.fn()
};

function renderView(overrides = {}) {
  return render(<VendorRevenueView
    loading={false}
    error=""
    summary={{ totalSales: 250, monthlySales: 80, pendingPayments: 20, totalOrders: 5, averageOrderValue: 50, pendingOrders: 1, shippedOrders: 2, deliveredOrders: 2 }}
    transactions={[{ orderId: 12, customerName: 'Alex', orderDate: '2026-12-01', amount: 40, orderStatus: 'Shipped', paymentStatus: 'Paid', productName: 'Desk Lamp', quantity: 2 }]}
    chartData={[{ label: 'Dec', totalRevenue: 80 }]}
    period="monthly"
    {...callbacks}
    {...overrides}
  />);
}

describe('VendorRevenueView', () => {
  test('renders the shared revenue summary, chart and transaction details', () => {
    renderView();
    expect(screen.getByRole('heading', { level: 1, name: 'Revenue overview' })).toBeInTheDocument();
    expect(screen.getByText('Total sales')).toBeInTheDocument();
    expect(screen.getByText('$250.00')).toBeInTheDocument();
    expect(screen.getByText('Pending / shipped')).toBeInTheDocument();
    expect(screen.getByText('1 / 2')).toBeInTheDocument();
    expect(screen.getByText('2 delivered')).toBeInTheDocument();
    expect(screen.getByText('Desk Lamp × 2')).toBeInTheDocument();
    expect(screen.getByText('Paid')).toBeInTheDocument();
  });

  test('passes monthly and yearly period selections to the adapter', () => {
    renderView();
    fireEvent.click(screen.getByRole('button', { name: 'Yearly' }));
    expect(callbacks.onPeriodChange).toHaveBeenCalledWith('yearly');
    expect(screen.getByRole('button', { name: 'Monthly' })).toHaveAttribute('aria-pressed', 'true');
  });

  test('shows an empty chart and transaction state without inventing records', () => {
    renderView({ chartData: [], transactions: [] });
    expect(screen.getByText('No revenue data available for the selected period.')).toBeInTheDocument();
    expect(screen.getByText('No transactions available yet.')).toBeInTheDocument();
  });

  test('shows loading and retryable error states', () => {
    const { rerender } = renderView({ loading: true });
    expect(screen.getByRole('status')).toHaveTextContent('Loading revenue data');
    rerender(<VendorRevenueView error="Could not load revenue." onRetry={callbacks.onRetry} />);
    expect(screen.getByRole('alert')).toHaveTextContent('Could not load revenue.');
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(callbacks.onRetry).toHaveBeenCalled();
  });

  test('exposes the existing quick actions', () => {
    renderView();
    fireEvent.click(screen.getByRole('button', { name: 'View all orders' }));
    fireEvent.click(screen.getByRole('button', { name: 'Manage products' }));
    fireEvent.click(screen.getByRole('button', { name: 'Print report' }));
    expect(callbacks.onViewOrders).toHaveBeenCalled();
    expect(callbacks.onManageProducts).toHaveBeenCalled();
    expect(callbacks.onPrint).toHaveBeenCalled();
  });
});
