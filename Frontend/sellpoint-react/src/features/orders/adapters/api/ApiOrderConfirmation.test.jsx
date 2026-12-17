import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import api from '../../../../services/api';
import ApiOrderConfirmation from './ApiOrderConfirmation';

vi.mock('../../../../services/api', () => ({ default: { get: vi.fn() } }));
vi.mock('../../../../components/CustomerHeader', () => ({ default: () => <div>Customer header</div> }));
vi.mock('../../../../components/CustomerFooter', () => ({ default: () => <div>Customer footer</div> }));
vi.mock('../../../../components/CustomerPageLayout', () => ({
  default: ({ children }) => <div>{children}</div>
}));

describe('ApiOrderConfirmation', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.setItem('token', 'test-token');
  });

  it('loads the order and its items from the existing API endpoints', async () => {
    api.get
      .mockResolvedValueOnce({ data: { orderId: 42, orderDate: '2026-12-16', orderStatus: 'Pending', paymentStatus: 'Pending', paymentMethod: 'CashOnDelivery', subTotal: 20, shippingCost: 5, taxAmount: 2, totalAmount: 27 } })
      .mockResolvedValueOnce({ data: [{ orderItemId: 1, productName: 'Notebook', quantity: 1, unitPrice: 20, totalPrice: 20 }] });

    render(<MemoryRouter initialEntries={['/order-confirmation/42']}>
      <Routes><Route path="/order-confirmation/:id" element={<ApiOrderConfirmation/>}/></Routes>
    </MemoryRouter>);

    expect(screen.getByRole('status')).toHaveTextContent('Loading your order details');
    await screen.findByText('Notebook');
    expect(api.get).toHaveBeenNthCalledWith(1, '/orders/42');
    expect(api.get).toHaveBeenNthCalledWith(2, '/orders/42/items');
    expect(screen.getByText('#42')).toBeInTheDocument();
  });

  it('shows a retry action when the API request fails', async () => {
    api.get.mockRejectedValueOnce(new Error('Network unavailable'));
    render(<MemoryRouter initialEntries={['/order-confirmation/42']}>
      <Routes><Route path="/order-confirmation/:id" element={<ApiOrderConfirmation/>}/></Routes>
    </MemoryRouter>);

    expect(await screen.findByRole('alert')).toHaveTextContent('Failed to load order details');
    api.get
      .mockResolvedValueOnce({ data: { orderId: 42, orderDate: '2026-12-16', orderStatus: 'Pending', paymentStatus: 'Pending', paymentMethod: 'CashOnDelivery', subTotal: 20, shippingCost: 5, taxAmount: 2, totalAmount: 27 } })
      .mockResolvedValueOnce({ data: [] });
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    await waitFor(() => expect(screen.getByText('#42')).toBeInTheDocument());
  });
});
