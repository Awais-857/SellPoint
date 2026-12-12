import React from 'react';
import { MemoryRouter } from 'react-router-dom';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, test, vi } from 'vitest';
import WishlistView from './WishlistView';
const renderView = element => render(<MemoryRouter>{element}</MemoryRouter>);
describe('WishlistView', () => {
  test('renders API wishlist items and supports removal', () => {
    const onRemove = vi.fn();
    renderView(<WishlistView mode="api" items={[{ productId: 4, productName: 'Desk Lamp', businessName: 'Home Store', price: 25, isVisible: true, isAvailable: true }]} onRemove={onRemove} />);
    expect(screen.getByRole('heading', { name: 'My wishlist' })).toBeInTheDocument();
    expect(screen.getByText('Home Store')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Remove' }));
    expect(onRemove).toHaveBeenCalledWith(4);
  });
  test('shows Demo variant action and delegates it', () => {
    const onPrimaryAction = vi.fn();
    const item = { productId: 8, productName: 'T-Shirt', variants: [{ variantId: 2 }], isVisible: true, isAvailable: true, price: 20 };
    renderView(<WishlistView mode="demo" items={[item]} onPrimaryAction={onPrimaryAction} />);
    fireEvent.click(screen.getByRole('button', { name: 'Choose options' }));
    expect(onPrimaryAction).toHaveBeenCalledWith(item);
  });
  test('renders unavailable items with a remove action', () => {
    const onRemove = vi.fn();
    renderView(<WishlistView mode="demo" items={[{ productId: 99, productName: 'Product no longer available', isMissing: true, isAvailable: false }]} onRemove={onRemove} />);
    expect(screen.getByText('This product is no longer publicly available.')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Remove' }));
    expect(onRemove).toHaveBeenCalledWith(99);
  });
  test('shows loading and error states', () => {
    const { rerender } = renderView(<WishlistView loading />);
    expect(screen.getByText('Loading wishlist...')).toBeInTheDocument();
    rerender(<MemoryRouter><WishlistView error="Could not load wishlist." onRetry={vi.fn()} /></MemoryRouter>);
    expect(screen.getByRole('alert')).toHaveTextContent('Could not load wishlist.');
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument();
  });
});
