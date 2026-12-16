import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import DemoOrderConfirmation from './DemoOrderConfirmation';
import { useDemo } from '../../../../demo/DemoProvider';
import { getOrderDemoPayment, simulateDemoCardPayment } from '../../../../demo/demoPaymentService';

vi.mock('../../../../demo/DemoProvider', () => ({ useDemo: vi.fn() }));
vi.mock('../../../../demo/demoPaymentService', () => ({
  getOrderDemoPayment: vi.fn(),
  simulateDemoCardPayment: vi.fn()
}));
vi.mock('../../../../components/CustomerHeader', () => ({ default: () => <div>Customer header</div> }));
vi.mock('../../../../components/CustomerFooter', () => ({ default: () => <div>Customer footer</div> }));
vi.mock('../../../../demo/DemoCustomerHeader', () => ({ default: () => <div>Demo header</div> }));
vi.mock('../../../../components/CustomerPageLayout', () => ({
  default: ({ children }) => <div>{children}</div>
}));

describe('DemoOrderConfirmation', () => {
  it('shows the demo notice and simulated payment actions for a pending card payment', () => {
    const updateDemoState = vi.fn();
    const order = {
      orderId: 5001, customerId: 7, orderDate: '2026-12-16', orderStatus: 'Pending',
      paymentStatus: 'Pending', paymentMethod: 'Demo Card (no charge)', subtotal: 50,
      shipping: 5, tax: 5, totalAmount: 60, items: [{ orderItemId: 1, productName: 'Demo Mug', quantity: 1, unitPrice: 50, itemTotal: 50 }]
    };
    useDemo.mockReturnValue({ session: { userId: 7 }, demoState: { orders: [order] }, updateDemoState });
    getOrderDemoPayment.mockReturnValue({ method: 'Demo Card (no charge)', status: 'Pending' });

    render(<MemoryRouter initialEntries={['/order-confirmation/5001']}>
      <Routes><Route path="/order-confirmation/:id" element={<DemoOrderConfirmation/>}/></Routes>
    </MemoryRouter>);

    expect(screen.getByText(/No real payment or shipment was created/)).toBeInTheDocument();
    expect(screen.getByText('Demo Mug')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Simulate successful payment' }));
    expect(updateDemoState).toHaveBeenCalledTimes(1);
    const updater = updateDemoState.mock.calls[0][0];
    simulateDemoCardPayment.mockReturnValue({ orders: [order] });
    updater({ orders: [order] });
    expect(simulateDemoCardPayment).toHaveBeenCalledWith({ orders: [order] }, 5001, 7, 'Success');
  });

  it('does not expose another customer's order', () => {
    useDemo.mockReturnValue({ session: { userId: 8 }, demoState: { orders: [{ orderId: 5001, customerId: 7 }] }, updateDemoState: vi.fn() });
    render(<MemoryRouter initialEntries={['/order-confirmation/5001']}>
      <Routes><Route path="/order-confirmation/:id" element={<DemoOrderConfirmation/>}/></Routes>
    </MemoryRouter>);
    expect(screen.getByRole('alert')).toHaveTextContent('We couldn’t load this order');
  });
});
