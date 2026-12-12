import React from 'react';
import { MemoryRouter } from 'react-router-dom';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, test, vi } from 'vitest';
import WishlistView from './WishlistView';

const classNames = {
  content: 'content', eyebrow: 'eyebrow', intro: 'intro', feedback: 'feedback',
  error: 'error', loading: 'loading', empty: 'empty', grid: 'grid', card: 'card',
  status: 'status', actions: 'actions', unavailable: 'unavailable'
};
const renderView = element => render(<MemoryRouter>{element}</MemoryRouter>);

describe('WishlistView', () => {
  test('renders prepared wishlist items and supports removal', () => {
    const onRemove = vi.fn();
    renderView(<WishlistView
      items={[{ productId: 4, productName: 'Desk Lamp', businessName: 'Home Store', price: 25, isVisible: true, isAvailable: true, primaryActionLabel: 'Move to cart' }]}
      onRemove={onRemove} classNames={classNames} />);
    expect(screen.getByRole('heading', { name: 'My wishlist' })).toBeInTheDocument();
    expect(screen.getByText('YOUR SHOPPING')).toBeInTheDocument();
    expect(screen.getByText('Keep products you may want to purchase later.')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'My wishlist' }).closest('header').querySelector('svg')).toBeInTheDocument();
    expect(screen.getByText('Home Store')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Remove' }));
    expect(onRemove).toHaveBeenCalledWith(4);
  });

  test('renders the primary action label supplied by its adapter', () => {
    const onPrimaryAction = vi.fn();
    const item = { productId: 8, productName: 'T-Shirt', isVisible: true, isAvailable: true, price: 20, primaryActionLabel: 'Choose options' };
    renderView(<WishlistView items={[item]} onPrimaryAction={onPrimaryAction} classNames={classNames} />);
    fireEvent.click(screen.getByRole('button', { name: 'Choose options' }));
    expect(onPrimaryAction).toHaveBeenCalledWith(item);
  });

  test('hides primary action for unavailable products and keeps remove available', () => {
    const onRemove = vi.fn();
    renderView(<WishlistView
      items={[{ productId: 99, productName: 'Unavailable item', isVisible: false, isAvailable: false, statusLabel: 'Unavailable', unavailableDescription: 'This product is no longer publicly available.' }]}
      onRemove={onRemove} classNames={classNames} />);
    expect(screen.getByText('This product is no longer publicly available.')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Move to cart' })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Remove' }));
    expect(onRemove).toHaveBeenCalledWith(99);
  });

  test('renders loading and retryable error states', () => {
    const onRetry = vi.fn();
    const { rerender } = renderView(<WishlistView loading classNames={classNames} />);
    expect(screen.getByText('Loading wishlist...')).toBeInTheDocument();
    rerender(<MemoryRouter><WishlistView error="Could not load wishlist." onRetry={onRetry} classNames={classNames} /></MemoryRouter>);
    expect(screen.getByRole('alert')).toHaveTextContent('Could not load wishlist.');
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(onRetry).toHaveBeenCalledOnce();
  });

  test('uses the shared customer page layout slots', () => {
    renderView(<WishlistView header={<div>Customer header</div>} footer={<div>Customer footer</div>} classNames={classNames} />);
    expect(screen.getByText('Customer header')).toBeInTheDocument();
    expect(screen.getByText('Customer footer')).toBeInTheDocument();
  });
});
