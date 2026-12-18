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
      Footer={() => <footer>Customer footer</footer>}
      onAddToCart={vi.fn()}
    />
  );
}

const renderCatalogue = (catalogService, isDemoMode = false, initialEntry = '/products') => render(
  <MemoryRouter initialEntries={[initialEntry]}>
    <CatalogueHarness catalogService={catalogService} isDemoMode={isDemoMode} />
  </MemoryRouter>
);

describe('ProductListingView', () => {
  test('renders catalogue content and loads categories and products through its controller', async () => {
    const catalogService = createCatalogService();

    renderCatalogue(catalogService);

    expect(screen.getByText('Customer header')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Shop products' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Filters' })).toBeInTheDocument();
    expect(screen.queryByText('Refine your results')).not.toBeInTheDocument();

    await waitFor(() => {
      expect(catalogService.getCategories).toHaveBeenCalledOnce();
      expect(catalogService.listProducts).toHaveBeenCalled();
    });

    expect(screen.getByRole('button', { name: 'Electronics' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'No products found' })).toBeInTheDocument();
  });

  test('renders the shared customer footer and does not duplicate the header search', async () => {
    renderCatalogue(createCatalogService());

    expect(screen.getByRole('contentinfo')).toHaveTextContent('Customer footer');
    expect(screen.queryByRole('search')).not.toBeInTheDocument();
  });

  test('applies a search term supplied by the header URL query', async () => {
    const catalogService = createCatalogService();

    renderCatalogue(catalogService, false, '/products?search=wireless');

    await waitFor(() => {
      expect(catalogService.listProducts.mock.calls.some(([filters]) => filters.searchTerm === 'wireless')).toBe(true);
    });
  });

  test('keeps the existing sort choices and applies the selected sort', async () => {
    const catalogService = createCatalogService();

    renderCatalogue(catalogService);

    const sortSelect = screen.getByRole('combobox', { name: 'Sort by' });
    expect(sortSelect).toHaveDisplayValue('Newest first');
    expect(sortSelect.querySelectorAll('option')).toHaveLength(7);

    fireEvent.change(sortSelect, { target: { value: 'Price-ASC' } });

    await waitFor(() => {
      expect(catalogService.listProducts.mock.calls.some(([filters]) => filters.sortBy === 'Price' && filters.sortOrder === 'ASC')).toBe(true);
    });
  });

  test('opens Categories by default and retains independent accordion state and selected values', async () => {
    const catalogService = createCatalogService();
    renderCatalogue(catalogService, true);

    const categories = screen.getByText('Categories').closest('details');
    const priceRange = screen.getByText('Price Range').closest('details');
    const rating = screen.getByText('Minimum Rating').closest('details');
    const availability = screen.getByText('Availability').closest('details');

    expect(categories).toHaveAttribute('open');
    expect(priceRange).not.toHaveAttribute('open');
    expect(rating).not.toHaveAttribute('open');
    expect(availability).not.toHaveAttribute('open');

    // Categories load asynchronously through the catalogue controller.
    await screen.findByRole('button', { name: 'Electronics' });

    fireEvent.click(screen.getByText('Categories'));
    expect(categories).not.toHaveAttribute('open');
    fireEvent.click(screen.getByText('Categories'));
    expect(categories).toHaveAttribute('open');
    fireEvent.click(screen.getByRole('button', { name: 'Electronics' }));
    fireEvent.click(screen.getByText('Categories'));
    expect(categories).not.toHaveAttribute('open');

    fireEvent.click(screen.getByText('Categories'));
    expect(screen.getByRole('button', { name: 'Electronics' })).toHaveAttribute('aria-pressed', 'true');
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
      expect(catalogService.listProducts.mock.calls.some(([filters]) => String(filters.categoryId) === '4')).toBe(true);
    });
  });
});
