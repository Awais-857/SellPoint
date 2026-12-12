import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, test, vi } from 'vitest';
import StoreListingView from './StoreListingView';
import StoreDetailView from './StoreDetailView';

describe('Store views', () => {
  test('renders API stores and delegates store navigation', () => {
    const onVisitStore = vi.fn();
    render(<StoreListingView mode="api" stores={[{ storeId: 8, storeName: 'Books Corner', productCount: 5 }]} onVisitStore={onVisitStore} />);
    expect(screen.getByRole('heading', { name: 'Discover stores' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Visit store/ }));
    expect(onVisitStore).toHaveBeenCalledWith(8);
  });

  test('filters the Demo store list through its adapter callback', () => {
    const onSearchChange = vi.fn();
    render(<StoreListingView mode="demo" search="book" onSearchChange={onSearchChange} stores={[]} />);
    fireEvent.change(screen.getByLabelText('Search stores'), { target: { value: 'books' } });
    expect(onSearchChange).toHaveBeenCalledWith('books');
    expect(screen.getByText('No stores match your search.')).toBeInTheDocument();
  });

  test('shows unavailable state and browse action for a missing store', () => {
    const onBrowseStores = vi.fn();
    render(<StoreDetailView mode="api" error="This store is not available." onBrowseStores={onBrowseStores} />);
    expect(screen.getByRole('heading', { name: 'Store unavailable' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Browse stores' }));
    expect(onBrowseStores).toHaveBeenCalledOnce();
  });

  test('renders Demo store products and review content', () => {
    render(<StoreDetailView mode="demo" store={{ vendorId: 4, businessName: 'Demo Store', publicProductCount: 1 }}
      result={{ totalCount: 1, totalPages: 1, categories: [] }}
      products={[]} reviews={[]} />);
    expect(screen.getByRole('heading', { name: 'Demo Store' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Customer reviews' })).toBeInTheDocument();
  });
});
