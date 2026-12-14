import React from 'react';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import api from '../../../../../services/api';
import ApiVendorRevenue from './ApiVendorRevenue';

vi.mock('../../../../../services/api', () => ({ default: { get: vi.fn() } }));
vi.mock('../../../../../components/DashboardShell', () => ({ default: () => <header>Vendor navigation</header> }));

describe('ApiVendorRevenue', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.get.mockImplementation((path, options = {}) => {
      if (path.endsWith('/summary')) return Promise.resolve({ data: { totalSales: 100, monthlySales: 40 } });
      if (path.endsWith('/transactions')) return Promise.resolve({ data: [{ orderId: 7, customerName: 'Customer', orderDate: '2026-12-01', totalAmount: 40, orderStatus: 'Delivered', paymentStatus: 'Paid' }] });
      if (path.endsWith('/chart')) return Promise.resolve({ data: [{ label: options.params.period === 'yearly' ? '2026' : 'Dec', totalRevenue: 40 }] });
      return Promise.reject(new Error('Unexpected endpoint'));
    });
  });

  test('loads the existing revenue endpoints and displays their data', async () => {
    const { container } = render(<MemoryRouter><ApiVendorRevenue /></MemoryRouter>);
    expect(container.querySelector('.vendor-dashboard-page')).toBeInTheDocument();
    expect(screen.getByText('Vendor navigation')).toBeInTheDocument();
    await screen.findByRole('cell', { name: 'Customer' });
    expect(screen.getByRole('heading', { name: 'Revenue Overview (Last 6 Months)' })).toBeInTheDocument();
    expect(api.get).toHaveBeenCalledWith('/vendor/revenue/summary');
    expect(api.get).toHaveBeenCalledWith('/vendor/revenue/transactions', { params: { limit: 10 } });
    expect(api.get).toHaveBeenCalledWith('/vendor/revenue/chart', { params: { period: 'monthly' } });
  });

  test('requests the yearly chart when the period changes', async () => {
    const { container } = render(<MemoryRouter><ApiVendorRevenue /></MemoryRouter>);
    expect(container.querySelector('.vendor-dashboard-page')).toBeInTheDocument();
    await screen.findByRole('cell', { name: 'Customer' });
    fireEvent.click(screen.getByRole('button', { name: 'Yearly' }));
    await waitFor(() => expect(api.get).toHaveBeenCalledWith('/vendor/revenue/chart', { params: { period: 'yearly' } }));
    expect(screen.getByRole('heading', { name: 'Revenue Overview (Last 5 Years)' })).toBeInTheDocument();
  });
});
