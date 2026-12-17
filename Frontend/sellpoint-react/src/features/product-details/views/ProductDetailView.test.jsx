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
  return <ProductDetailView {...controller} isDemoMode Header={() => <header>Customer header</header>}
    WishlistButton={() => <button type="button">Wishlist</button>} />;
}
const renderDetail = service => render(
  <MemoryRouter initialEntries={['/product/12']}>
    <Routes><Route path="/product/:id" element={<Harness service={service} />} /></Routes>
  </MemoryRouter>
);

describe('ProductDetailView', () => {
  test('loads product details and displays the empty reviews state', async () => {
    const service = createService();
    renderDetail(service);
    expect(screen.getByText('Loading product details...')).toBeInTheDocument();
    expect(await screen.findByRole('heading', { name: 'Demo headphones' })).toBeInTheDocument();
    expect(screen.getByText('Wireless headphones')).toBeInTheDocument();
    expect(screen.getByText('No reviews yet. Be the first to review this product!')).toBeInTheDocument();
    expect(service.getProductById).toHaveBeenCalledWith('12');
    expect(service.getProductReviews).toHaveBeenCalledWith('12');
  });

  test.each([0, 1, 2, 3, 4])('renders %i related products without showing empty cards', async count => {
    const service = createService();
    service.listProducts.mockResolvedValue({
      products: Array.from({ length: count }, (_, index) => ({
        productId: index + 13, productName: `Related product ${index + 1}`, price: 35, imageUrl: ''
      }))
    });
    renderDetail(service);

    if (count === 0) {
      expect(await screen.findByRole('heading', { name: 'Demo headphones' })).toBeInTheDocument();
      expect(screen.queryByRole('heading', { name: 'You May Also Like' })).not.toBeInTheDocument();
    } else {
      expect(await screen.findByRole('heading', { name: 'You May Also Like' })).toBeInTheDocument();
      const grid = screen.getByRole('region', { name: 'You May Also Like' }).querySelector('[class*="grid"]');
      expect(grid.children).toHaveLength(count);
      expect(screen.getAllByRole('link', { name: /View Related product/ })).toHaveLength(count);
    }
  });

  test('does not recommend the product currently being viewed', async () => {
    const service = createService();
    service.listProducts.mockResolvedValue({ products: [product, { productId: 13, productName: 'Related item', price: 10 }] });
    renderDetail(service);
    expect(await screen.findByRole('link', { name: 'View Related item' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'View Demo headphones' })).not.toBeInTheDocument();
  });

  test('distinguishes a missing product from a temporary product request failure', async () => {
    const missingService = createService();
    missingService.getProductById.mockResolvedValue(null);
    renderDetail(missingService);
    expect(await screen.findByRole('heading', { name: 'Product not found' })).toBeInTheDocument();
  });

  test('treats an API 404 response as a missing product', async () => {
    const service = createService();
    service.getProductById.mockRejectedValue({ response: { status: 404 } });
    renderDetail(service);
    expect(await screen.findByRole('heading', { name: 'Product not found' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Try again' })).not.toBeInTheDocument();
  });

  test('shows a retryable error when the product request fails', async () => {
    const service = createService();
    service.getProductById.mockRejectedValue(new Error('Network unavailable'));
    renderDetail(service);
    expect(await screen.findByText("We couldn't load product details. Please try again.")).toBeInTheDocument();
  });

  test('retries a temporary product request failure', async () => {
    const service = createService();
    service.getProductById.mockRejectedValueOnce(new Error('Network unavailable')).mockResolvedValue(product);
    renderDetail(service);
    fireEvent.click(await screen.findByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('heading', { name: 'Demo headphones' })).toBeInTheDocument();
    expect(service.getProductById).toHaveBeenCalledTimes(2);
  });

  test('does not show an empty-review message when the review request fails', async () => {
    const service = createService();
    service.getProductReviews.mockRejectedValue(new Error('Network unavailable'));
    renderDetail(service);
    expect(await screen.findByRole('alert')).toHaveTextContent("Reviews couldn't be loaded");
    expect(screen.queryByText('No reviews yet. Be the first to review this product!')).not.toBeInTheDocument();
  });

  test('retries a failed review request', async () => {
    const service = createService();
    service.getProductReviews.mockRejectedValueOnce(new Error('Network unavailable'))
      .mockResolvedValue([{ reviewId: 1, customerName: 'Customer', rating: 5, comment: 'Great', createdDate: '2026-12-01' }]);
    renderDetail(service);
    const retry = await screen.findByRole('button', { name: 'Try again' });
    fireEvent.click(retry);
    expect(await screen.findByText('Great')).toBeInTheDocument();
    expect(service.getProductReviews).toHaveBeenCalledTimes(2);
  });

  test('keeps quantity input and custom controls within the selected variant stock limits', async () => {
    renderDetail(createService());
    await screen.findByRole('heading', { name: 'Demo headphones' });

    expect(screen.getByLabelText('Choose an option')).toHaveValue('21');
    expect(screen.getByText('✓ In Stock (3 available)')).toBeInTheDocument();

    const quantityInput = screen.getByRole('spinbutton');
    const decreaseButton = screen.getByRole('button', { name: 'Decrease quantity' });
    const increaseButton = screen.getByRole('button', { name: 'Increase quantity' });

    expect(quantityInput).toHaveAttribute('min', '1');
    expect(quantityInput).toHaveAttribute('max', '3');
    expect(quantityInput).toHaveValue(1);
    expect(decreaseButton).toBeDisabled();

    fireEvent.click(increaseButton);
    expect(quantityInput).toHaveValue(2);
    expect(increaseButton).toBeEnabled();

    fireEvent.click(increaseButton);
    expect(quantityInput).toHaveValue(3);
    expect(increaseButton).toBeDisabled();

    fireEvent.click(decreaseButton);
    expect(quantityInput).toHaveValue(2);
    expect(decreaseButton).toBeEnabled();
  });
});
