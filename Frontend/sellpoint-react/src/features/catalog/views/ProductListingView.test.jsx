import React from 'react';
import { MemoryRouter } from 'react-router-dom';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, test, vi } from 'vitest';
import ProductListingView from './ProductListingView';
import useProductListingController from '../hooks/useProductListingController';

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

function CatalogueHarness({ catalogService, isDemoMode }) {
  const controller = useProductListingController({ catalogService, isDemoMode });
  return (
    <ProductListingView
      controller={controller}
      isDemoMode={isDemoMode}
      Header={() => <div>Customer header</div>}
      onAddToCart={vi.fn()}
    />
  );
}

const renderCatalogue = (catalogService, isDemoMode = false) => render(
  <MemoryRouter initialEntries={['/products']}>
    <CatalogueHarness catalogService={catalogService} isDemoMode={isDemoMode} />
  </MemoryRouter>
);

describe('ProductListingView', () => {
  test('renders catalogue content and loads categories and products through its controller', async () => {
    const catalogService = createCatalogService();

    renderCatalogue(catalogService);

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
    renderCatalogue(createCatalogService(), false);
    expect(screen.queryByText('Minimum Rating')).not.toBeInTheDocument();

    renderCatalogue(createCatalogService(), true);
    expect(await screen.findAllByText('Minimum Rating')).toHaveLength(1);
    expect(screen.getByText('In-stock products only')).toBeInTheDocument();
  });

  test('passes the selected category to the catalogue service', async () => {
    const catalogService = createCatalogService();

    renderCatalogue(catalogService);

    await screen.findByRole('button', { name: 'Electronics' });
    fireEvent.click(screen.getByRole('button', { name: 'Electronics' }));

    await waitFor(() => {
      expect(catalogService.listProducts).toHaveBeenLastCalledWith(
        expect.objectContaining({ categoryId: 4 })
      );
    });
  });
});
