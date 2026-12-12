import React from 'react';
import { MemoryRouter } from 'react-router-dom';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, test, vi } from 'vitest';
import ProductListingView from './ProductListingView';

const createCatalogService = () => ({
  getCategories: vi.fn().mockResolvedValue([
    { categoryId: 4, categoryName: 'Electronics' }
  ]),
  listProducts: vi.fn().mockResolvedValue({
    products: [],
    totalCount: 0,
    totalPages: 1
  })
});

describe('ProductListingView', () => {
  test('renders catalogue content and loads categories and products through its service', async () => {
    const catalogService = createCatalogService();

    render(
      <MemoryRouter initialEntries={['/products']}>
        <ProductListingView
          catalogService={catalogService}
          isDemoMode={false}
          Header={() => <div>Customer header</div>}
          onAddToCart={vi.fn()}
        />
      </MemoryRouter>
    );

    expect(screen.getByText('Customer header')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Shop products' })).toBeInTheDocument();

    await waitFor(() => {
      expect(catalogService.getCategories).toHaveBeenCalledOnce();
      expect(catalogService.listProducts).toHaveBeenCalled();
    });

    expect(screen.getByRole('button', { name: 'Electronics' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'No products found' })).toBeInTheDocument();
  });

  test('keeps Demo-only rating and stock filters out of API presentation', async () => {
    const apiCatalogService = createCatalogService();
    const { unmount } = render(
      <MemoryRouter>
        <ProductListingView
          catalogService={apiCatalogService}
          isDemoMode={false}
          onAddToCart={vi.fn()}
        />
      </MemoryRouter>
    );

    expect(screen.queryByText('Minimum Rating')).not.toBeInTheDocument();
    unmount();

    render(
      <MemoryRouter>
        <ProductListingView
          catalogService={createCatalogService()}
          isDemoMode
          onAddToCart={vi.fn()}
        />
      </MemoryRouter>
    );

    expect(await screen.findByText('Minimum Rating')).toBeInTheDocument();
    expect(screen.getByText('In-stock products only')).toBeInTheDocument();
  });

  test('passes the selected category to the catalogue service', async () => {
    const catalogService = createCatalogService();

    render(
      <MemoryRouter initialEntries={['/products']}>
        <ProductListingView
          catalogService={catalogService}
          isDemoMode={false}
          onAddToCart={vi.fn()}
        />
      </MemoryRouter>
    );

    await screen.findByRole('button', { name: 'Electronics' });
    fireEvent.click(screen.getByRole('button', { name: 'Electronics' }));

    await waitFor(() => {
      expect(catalogService.listProducts).toHaveBeenLastCalledWith(
        expect.objectContaining({ categoryId: 4 })
      );
    });
  });
});
