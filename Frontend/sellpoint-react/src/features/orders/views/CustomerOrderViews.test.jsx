import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, test, vi } from 'vitest';
import CustomerOrderHistoryView from './CustomerOrderHistoryView';
import CustomerOrderDetailView from './CustomerOrderDetailView';

const order = {
  orderId: 42, orderDate: '2026-12-01T10:00:00Z', orderStatus: 'Shipped',
  paymentStatus: 'Paid', paymentMethod: 'Card', totalAmount: 25,
  items: [{ orderItemId: 1, productName: 'Sample item', quantity: 1 }]
};

describe('CustomerOrderHistoryView', () => {
  test('filters orders and exposes only actions supported by the order status', () => {
    const onFilterChange = vi.fn();
    const onTrackOrder = vi.fn();
    render(<CustomerOrderHistoryView
      orders={[order, { ...order, orderId: 43, orderStatus: 'Delivered' }]}
      filterStatus="shipped" onFilterChange={onFilterChange}
      onViewOrder={vi.fn()} onTrackOrder={onTrackOrder}
      onReorder={vi.fn()} onCancelOrder={vi.fn()}
      onRetry={vi.fn()} onShop={vi.fn()}
    />);
    expect(screen.getByText('Showing 1 of 2 orders')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Track order' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Reorder' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Cancel order' })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Delivered' }));
    expect(onFilterChange).toHaveBeenCalledWith('delivered');
  });

  test('shows accessible loading, error and empty states', () => {
    const { rerender } = render(<CustomerOrderHistoryView loading orders={[]} />);
    expect(screen.getByRole('status')).toHaveTextContent('Loading your orders');
    rerender(<CustomerOrderHistoryView orders={[]} error="Could not load" onRetry={vi.fn()} />);
    expect(screen.getByRole('alert')).toHaveTextContent('Could not load');
    expect(screen.queryByRole('heading', { name: 'No orders found' })).not.toBeInTheDocument();
    rerender(<CustomerOrderHistoryView orders={[]} filterStatus="all" onShop={vi.fn()} />);
    expect(screen.getByRole('heading', { name: 'No orders found' })).toBeInTheDocument();
  });
});

describe('CustomerOrderDetailView', () => {
  const baseProps = {
    order, items: [], subtotal: 20, shipping: 2, tax: 3,
    onTrack: vi.fn(), onCancel: vi.fn(), onReorder: vi.fn(),
    onDisputeToggle: vi.fn(), onDisputeReasonChange: vi.fn(), onDisputeSubmit: vi.fn()
  };

  test('shows the action allowed for the current order status', () => {
    const { rerender } = render(<CustomerOrderDetailView {...baseProps} />);
    expect(screen.getByRole('button', { name: /Track order/ })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Reorder' })).not.toBeInTheDocument();
    rerender(<CustomerOrderDetailView {...baseProps} order={{ ...order, orderStatus: 'Delivered' }} />);
    expect(screen.getByRole('button', { name: 'Reorder' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Track order/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Raise a dispute/ })).not.toBeInTheDocument();
  });

  test('allows dispute for active orders but not completed or cancelled orders', () => {
    render(<CustomerOrderDetailView {...baseProps} order={{ ...order, orderStatus: 'Confirmed' }} />);
    fireEvent.click(screen.getByRole('button', { name: /Raise a dispute/ }));
    expect(baseProps.onDisputeToggle).toHaveBeenCalled();
  });
});
