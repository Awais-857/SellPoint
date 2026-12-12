import React from 'react';
import { MemoryRouter } from 'react-router-dom';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, test, vi } from 'vitest';
import WishlistView from './WishlistView';
const renderView = element => render(<MemoryRouter>{element}</MemoryRouter>);

describe('WishlistView', () => {
  test('renders the shared heading without a leading icon', () => {
    renderView(<WishlistView />);
    const heading = screen.getByRole('heading', { name: 'My wishlist' });
    expect(screen.getByText('YOUR SHOPPING')).toBeInTheDocument();
    expect(screen.getByText('Keep products you may want to purchase later.')).toBeInTheDocument();
    expect(heading.closest('header').querySelector('svg')).not.toBeInTheDocument();
  });
  test('renders the empty wishlist with its Lucide heart icon', () => {
    renderView(<WishlistView />);
    const emptyState = screen.getByRole('heading', { name: 'Your wishlist is empty' }).parentElement;
    expect(within(emptyState).getByRole('button', { name: 'Explore products' })).toBeInTheDocument();
    expect(emptyState.querySelector('svg')).toBeInTheDocument();
  });
  test('renders prepared items and supports removal', () => {
    const onRemove = vi.fn();
    renderView(<WishlistView items={[{ productId: 4, productName: 'Desk Lamp', businessName: 'Home Store', price: 25, isVisible: true, isAvailable: true, primaryActionLabel: 'Move to cart' }]} onRemove={onRemove} />);
    expect(screen.getByText('Home Store')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Remove' }));
    expect(onRemove).toHaveBeenCalledWith(4);
  });
  test('uses the action label prepared by the adapter', () => {
    const onPrimaryAction = vi.fn();
    const item = { productId: 8, productName: 'T-Shirt', isVisible: true, isAvailable: true, price: 20, primaryActionLabel: 'Choose options' };
    renderView(<WishlistView items={[item]} onPrimaryAction={onPrimaryAction} />);
    fireEvent.click(screen.getByRole('button', { name: 'Choose options' }));
    expect(onPrimaryAction).toHaveBeenCalledWith(item);
  });
  test('keeps remove available for unavailable products', () => {
    const onRemove = vi.fn();
    renderView(<WishlistView items={[{ productId: 99, productName: 'Unavailable item', isVisible: false, isAvailable: false, statusLabel: 'Unavailable', unavailableDescription: 'This product is no longer publicly available.' }]} onRemove={onRemove} />);
    expect(screen.getByText('This product is no longer publicly available.')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Move to cart' })).not.toBeInTheDocument();
    expect(screen.getByLabelText('Wishlist item image unavailable')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Remove' }));
    expect(onRemove).toHaveBeenCalledWith(99);
  });
  test('renders loading and retryable error states', () => {
    const onRetry = vi.fn();
    const { rerender } = renderView(<WishlistView loading />);
    expect(screen.getByText('Loading wishlist...')).toBeInTheDocument();
    rerender(<MemoryRouter><WishlistView error="Could not load wishlist." onRetry={onRetry} /></MemoryRouter>);
    expect(screen.getByRole('alert')).toHaveTextContent('Could not load wishlist.');
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(onRetry).toHaveBeenCalledOnce();
  });
  test('uses shared header and footer slots', () => {
    renderView(<WishlistView header={<div>Customer header</div>} footer={<div>Customer footer</div>} />);
    expect(screen.getByText('Customer header')).toBeInTheDocument();
    expect(screen.getByText('Customer footer')).toBeInTheDocument();
  });
});
