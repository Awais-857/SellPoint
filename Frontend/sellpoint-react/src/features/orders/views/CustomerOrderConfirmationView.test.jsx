import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import CustomerOrderConfirmationView from './CustomerOrderConfirmationView';

const order = {
  orderId: 5123,
  orderDate: '2026-12-16T10:00:00.000Z',
  orderStatus: 'Pending',
  paymentStatus: 'Pending',
  paymentMethod: 'CashOnDelivery',
  subTotal: 100,
  shippingCost: 5,
  taxAmount: 10,
  totalAmount: 115,
  addressLine1: '10 Market Road',
  city: 'Lahore',
  country: 'Pakistan'
};

describe('CustomerOrderConfirmationView', () => {
  it('shows loading state', () => {
    render(<CustomerOrderConfirmationView loading onViewOrders={vi.fn()} onContinueShopping={vi.fn()}/>);
    expect(screen.getByRole('status')).toHaveTextContent('Loading your order details');
  });

  it('shows an error and retry action', () => {
    const retry = vi.fn();
    render(<CustomerOrderConfirmationView error="Unable to load order" onRetry={retry} onViewOrders={vi.fn()}/>);
    expect(screen.getByRole('alert')).toHaveTextContent('Unable to load order');
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(retry).toHaveBeenCalledTimes(1);
  });

  it('renders order information, items, address and totals', () => {
    render(<CustomerOrderConfirmationView
      order={order}
      items={[{ orderItemId: 1, productName: 'Desk Lamp', vendorName: 'Home Store', quantity: 2, unitPrice: 50, totalPrice: 100 }]}
      onViewOrders={vi.fn()}
      onContinueShopping={vi.fn()}
    />);
    expect(screen.getByText('Thank you for your order!')).toBeInTheDocument();
    expect(screen.getByText('#5123')).toBeInTheDocument();
    expect(screen.getByText('Desk Lamp')).toBeInTheDocument();
    expect(screen.getByText(/Sold by Home Store/)).toBeInTheDocument();
    expect(screen.getByText('10 Market Road, Lahore, Pakistan')).toBeInTheDocument();
    expect(screen.getByText('$115.00')).toBeInTheDocument();
  });

  it('shows payment failure without success messaging', () => {
    render(<CustomerOrderConfirmationView
      order={{ ...order, orderStatus: 'Cancelled', paymentStatus: 'Failed' }}
      onViewOrders={vi.fn()}
      onContinueShopping={vi.fn()}
    />);
    expect(screen.getByText('Payment was not successful')).toBeInTheDocument();
    expect(screen.queryByText('Thank you for your order!')).not.toBeInTheDocument();
  });

  it('provides the simulated payment actions only when requested', () => {
    const outcome = vi.fn();
    render(<CustomerOrderConfirmationView
      order={order}
      paymentSimulation
      onPaymentOutcome={outcome}
      onViewOrders={vi.fn()}
      onContinueShopping={vi.fn()}
    />);
    fireEvent.click(screen.getByRole('button', { name: 'Simulate successful payment' }));
    expect(outcome).toHaveBeenCalledWith('Success');
  });
});
