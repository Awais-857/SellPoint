import React from 'react';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import api from '../../../../../services/api';
import ApiVendorOrders from './ApiVendorOrders';

vi.mock('../../../../../services/api', () => ({ default: { get: vi.fn(), put: vi.fn() } }));
vi.mock('../../../../../components/DashboardShell', () => ({ default: () => <header>Vendor navigation</header> }));

describe('ApiVendorOrders', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.get.mockImplementation(path => {
      if (path === '/vendor/orders') return Promise.resolve({ data: [{
        orderId: 123, customerName: 'Amina Khan', orderDate: '2026-12-10',
        orderStatus: 'Pending', paymentStatus: 'Paid', totalAmount: 75,
        items: [{ orderItemId: 321, productId: 44, productName: 'Desk Lamp', quantity: 3, unitPrice: 25, totalPrice: 75, itemStatus: 'Pending' }]
      }] });
      return Promise.reject(new Error('Unexpected endpoint'));
    });
  });

  test('renders grouped orders, payment status and vendor-only item totals', async () => {
    const { container } = render(<MemoryRouter><ApiVendorOrders /></MemoryRouter>);
    expect(container.querySelector('.vendor-dashboard-page')).toBeInTheDocument();
    expect(screen.getByText('Vendor navigation')).toBeInTheDocument();
    expect(await screen.findByText('Amina Khan')).toBeInTheDocument();
    expect(screen.getByText('Desk Lamp')).toBeInTheDocument();
    expect(screen.getByText('Payment: Paid')).toBeInTheDocument();
    expect(screen.getAllByText('$75.00')).toHaveLength(2);
    expect(api.get).toHaveBeenCalledWith('/vendor/orders');
  });
});
