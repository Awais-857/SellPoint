import { beforeEach, describe, expect, test, vi } from 'vitest';
import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import VendorOrdersView from './VendorOrdersView';

const orders = [{
  orderId: 501,
  customerName: 'Amina Khan',
  orderDate: '2026-12-10',
  orderStatus: 'Pending',
  paymentStatus: 'Pending',
  vendorSubtotal: 42,
  items: [{ orderItemId: 801, productName: 'Desk Lamp', quantity: 2, unitPrice: 21, totalPrice: 42, itemStatus: 'Pending' }]
}];

const props = {
  orders,
  loading: false,
  error: '',
  filter: 'All',
  statusOptions: ['Pending', 'Confirmed', 'Shipped', 'Delivered'],
  onFilterChange: vi.fn(),
  onRetry: vi.fn(),
  onUpdateStatus: vi.fn(),
  updatingStatus: false
};

describe('VendorOrdersView', () => {
  beforeEach(() => vi.clearAllMocks());

  test('shows vendor-specific order totals and item information', () => {
    render(<VendorOrdersView {...props} />);
    expect(screen.getByText('Amina Khan')).toBeInTheDocument();
    expect(screen.getByText('$42.00')).toBeInTheDocument();
    expect(screen.getByText('Desk Lamp')).toBeInTheDocument();
    expect(screen.getByText("Your store's items")).toBeInTheDocument();
  });

  test('changes the selected order filter', () => {
    render(<VendorOrdersView {...props} />);
    fireEvent.click(screen.getByRole('button', { name: 'Pending' }));
    expect(props.onFilterChange).toHaveBeenCalledWith('Pending');
  });

  test('shows loading, error and empty states', () => {
    const { rerender } = render(<VendorOrdersView {...props} loading />);
    expect(screen.getByRole('status')).toHaveTextContent('Loading orders');
    rerender(<VendorOrdersView {...props} error="Unable to load orders" />);
    expect(screen.getByRole('alert')).toHaveTextContent('Unable to load orders');
    rerender(<VendorOrdersView {...props} orders={[]} />);
    expect(screen.getByText('No matching orders')).toBeInTheDocument();
  });

  test('requests an item status change after confirmation', () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    render(<VendorOrdersView {...props} />);
    fireEvent.change(screen.getByLabelText('Status for Desk Lamp'), { target: { value: 'Shipped' } });
    expect(props.onUpdateStatus).toHaveBeenCalledWith(801, 'Shipped');
    window.confirm.mockRestore();
  });
});
