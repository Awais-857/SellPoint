import React from 'react';
import { describe, expect, test, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import CartView from './CartView';
const item = { cartId: 1, productId: 1, productName: 'Test product', price: 20, quantity: 1, stockQuantity: 5, itemTotal: 20, vendorName: 'Test store', vendorId: 2, imageUrl: '', discountPercent: 0 };
function renderCart(items = [item]) {
 const cartService = { isLoggedIn: () => true, getCart: vi.fn().mockResolvedValue(items), updateQuantity: vi.fn().mockResolvedValue(undefined), removeItem: vi.fn().mockResolvedValue(undefined), clearCart: vi.fn().mockResolvedValue(undefined) };
 render(<MemoryRouter><CartView cartService={cartService} isDemoMode={false} Header={() => <header>Header</header>} /></MemoryRouter>);
 return cartService;
}
describe('CartView', () => {
 test('renders cart items and summary', async () => { renderCart(); expect(await screen.findByText('Test product')).toBeInTheDocument(); expect(screen.getByRole('heading', { name: 'Order Summary' })).toBeInTheDocument(); });
 test('renders empty cart state', async () => { renderCart([]); expect(await screen.findByText('Your cart is empty')).toBeInTheDocument(); });
 test('sends quantity changes to the supplied service', async () => { const service = renderCart(); await screen.findByText('Test product'); fireEvent.click(screen.getByRole('button', { name: 'Increase quantity of Test product' })); await waitFor(() => expect(service.updateQuantity).toHaveBeenCalledWith(1, 2)); });
});
