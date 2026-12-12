import React from 'react';
import { describe, expect, test, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import CartView from './CartView';

const item = {
  cartId: 1, productId: 1, productName: 'Test product', price: 20, quantity: 1,
  stockQuantity: 5, itemTotal: 20, vendorName: 'Test store', vendorId: 2,
  imageUrl: '', discountPercent: 0
};
const callbacks = {
  onRetry: vi.fn(), onDismissActionError: vi.fn(), onUpdateQuantity: vi.fn(),
  onRemoveItem: vi.fn(), onClearCart: vi.fn(), onCheckout: vi.fn(),
  onContinueShopping: vi.fn()
};
const summary = { subtotal: 20, shipping: 5, tax: 2, total: 27, itemCount: 1 };

function renderCart(overrides = {}) {
  return render(
    <MemoryRouter>
      <CartView
        header={<header>Header</header>}
        footer={<footer>Footer</footer>}
        cartItems={[item]}
        groupedItems={{ store: { vendorName: 'Test store', vendorId: 2, items: [item] } }}
        cartSummary={summary}
        {...callbacks}
        {...overrides}
      />
    </MemoryRouter>
  );
}

describe('CartView', () => {
  test('renders the shared shopping heading without a leading icon, cart items and summary', () => {
    renderCart();
    expect(screen.getByRole('heading', { name: 'Shopping cart' })).toBeInTheDocument();
    expect(screen.getByText('YOUR SHOPPING')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Shopping cart' }).closest('header').querySelector('svg')).not.toBeInTheDocument();
    expect(screen.getByText('Test product')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Order Summary' })).toBeInTheDocument();
    expect(screen.getByText('$27.00')).toBeInTheDocument();
  });

  test('renders the empty cart state with its icon', () => {
    renderCart({ cartItems: [], groupedItems: {} });
    expect(screen.getByText('Your cart is empty')).toBeInTheDocument();
    expect(screen.getByText('Your cart is empty').parentElement.querySelector('svg')).toBeInTheDocument();
  });

  test('passes quantity changes to the adapter callback', () => {
    renderCart();
    fireEvent.click(screen.getByRole('button', { name: 'Increase quantity of Test product' }));
    expect(callbacks.onUpdateQuantity).toHaveBeenCalledWith(1, 2);
  });

  test('keeps the page heading visible while loading', () => {
    renderCart({ loading: true });
    expect(screen.getByRole('heading', { name: 'Shopping cart' })).toBeInTheDocument();
    expect(screen.getByText('Loading your cart...')).toBeInTheDocument();
  });

  test('shows the guest checkout message only when requested by the adapter', () => {
    renderCart({ showGuestBanner: true });
    expect(screen.getByText(/browsing as a guest/i)).toBeInTheDocument();
  });
});
