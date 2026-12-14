import React from 'react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, test, vi } from 'vitest';
import useProductDetailController from '../hooks/useProductDetailController';
import ProductDetailView from './ProductDetailView';

const product = {
  productId: 12, productName: 'Demo headphones', categoryId: 2,
  categoryName: 'Electronics', vendorId: 4, businessName: 'Sound Store',
  price: 50, stockQuantity: 8, imageUrl: '', description: 'Wireless headphones',
  averageRating: 4, reviewCount: 1,
  variants: [{ variantId: 21, variantName: 'Black', price: 55, stockQuantity: 3 }]
};
const createService = () => ({
  getProductById: vi.fn().mockResolvedValue(product),
  getProductReviews: vi.fn().mockResolvedValue([]),
  listProducts: vi.fn().mockResolvedValue({ products: [] })
});

function Harness({ service, addToCart = vi.fn() }) {
  const controller = useProductDetailController({ catalogService: service, addToCart, isDemoMode: true });
  return <ProductDetailView {...controller} isDemoMode Header={() => <header>Customer header</header>} WishlistButton={() => <button type="button">Wishlist</button>} />;
}
const renderDetail = service => render(
  <MemoryRouter initialEntries={['/product/12']}>
    <Routes><Route path="/product/:id" element={<Harness service={service} />} /></Routes>
  </MemoryRouter>
);

describe('ProductDetailView', () => {
  test('loads and displays product details and reviews empty state', async () => {
    const service = createService();
    renderDetail(service);
    expect(screen.getByText('Loading product details...')).toBeInTheDocument();
    expect(await screen.findByRole('heading', { name: 'Demo headphones' })).toBeInTheDocument();
    expect(screen.getByText('Wireless headphones')).toBeInTheDocument();
    expect(screen.getByText('No reviews yet. Be the first to review this product!')).toBeInTheDocument();
    expect(service.getProductById).toHaveBeenCalledWith('12');
    expect(service.getProductReviews).toHaveBeenCalledWith('12');
  });

  test('shows related products as a responsive grid', async () => {
    const service = createService();
    service.listProducts.mockResolvedValue({
      products: [
        { productId: 13, productName: 'Related keyboard', price: 35, imageUrl: '' },
        { productId: 14, productName: 'Related mouse', price: 18, imageUrl: '' },
        { productId: 15, productName: 'Related monitor', price: 120, imageUrl: '' }
      ]
    });
    renderDetail(service);

    expect(await screen.findByText('Related keyboard')).toBeInTheDocument();
    expect(screen.getByText('Related mouse')).toBeInTheDocument();
    expect(screen.getByText('Related monitor')).toBeInTheDocument();
    const relatedGrid = document.querySelector('[class*="related-grid"]');
    expect(relatedGrid).toBeInTheDocument();
    expect(relatedGrid.children).toHaveLength(3);
    expect(relatedGrid.children[0].className).toContain('related-card');
    expect(service.listProducts).toHaveBeenCalledWith({ categoryId: 2, pageSize: 12, pageNumber: 1 });
  });

  test('shows not-found state when the product is missing', async () => {
    const service = createService();
    service.getProductById.mockResolvedValue(null);
    renderDetail(service);
    expect(await screen.findByText('Product not found')).toBeInTheDocument();
  });

  test('supports variant selection and quantity controls', async () => {
    renderDetail(createService());
    await screen.findByRole('heading', { name: 'Demo headphones' });
    expect(screen.getByLabelText('Choose an option')).toHaveValue('21');
    expect(screen.getByText('✓ In Stock (3 available)')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '+' }));
    expect(screen.getByRole('spinbutton')).toHaveValue(2);
    fireEvent.click(screen.getByRole('button', { name: '-' }));
    expect(screen.getByRole('spinbutton')).toHaveValue(1);
  });
});
