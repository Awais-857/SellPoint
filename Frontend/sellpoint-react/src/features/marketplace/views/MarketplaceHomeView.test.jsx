import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, test, vi } from 'vitest';
import MarketplaceHomeView from './MarketplaceHomeView';

describe('MarketplaceHomeView', () => {
  test('renders homepage sections and delegates navigation to its adapter', () => {
    const onNavigate = vi.fn();
    render(
      <MarketplaceHomeView
        header={<div>Customer header</div>}
        footer={<div>Customer footer</div>}
        categories={[{ categoryId: 7, categoryName: 'Electronics', imageUrl: 'https://images.unsplash.com/category.jpg' }]}
        stores={[{ id: 11, name: 'Sample Store', description: 'Useful gadgets', productCount: 4, logoUrl: 'https://images.unsplash.com/store-logo.jpg' }]}
        promotions={[{ couponId: 3, discountType: 'percentage', discountValue: 10, code: 'SAVE10', minimumSubtotal: 0 }]}
        showDiscoverStores
        onNavigate={onNavigate}
        onAddToCart={vi.fn()}
      />
    );

    expect(screen.getByText('Customer header')).toBeInTheDocument();
    expect(document.querySelector('.market-category-image img')).toHaveAttribute('src', 'https://images.unsplash.com/category.jpg');
    expect(document.querySelector('.market-category-image svg')).not.toBeInTheDocument();
    expect(document.querySelector('.market-store-icon img')).toHaveAttribute('src', 'https://images.unsplash.com/store-logo.jpg');
    expect(screen.getByRole('heading', { name: 'Discover more.Shop from independent stores.' })).toBeInTheDocument();
    expect(screen.getByRole('search')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('What are you looking for?')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Electronics/ }));
    expect(onNavigate).toHaveBeenCalledWith('/products?category=7');
    fireEvent.click(screen.getByRole('button', { name: 'Discover stores' }));
    expect(onNavigate).toHaveBeenCalledWith('/stores');
    fireEvent.click(screen.getByRole('button', { name: /Visit Sample Store/ }));
    expect(onNavigate).toHaveBeenCalledWith('/store/11');
    expect(screen.getByText('SAVE10')).toBeInTheDocument();
    expect(screen.getByText('Customer footer')).toBeInTheDocument();
  });


  test('shows promotion requirements and copies a coupon code', async () => {
    const onCopyCouponCode = vi.fn().mockResolvedValue(undefined);
    render(
      <MarketplaceHomeView
        promotions={[{
          couponId: 8,
          discountType: 'percentage',
          discountValue: 15,
          code: 'WELCOME15',
          minimumSubtotal: 50,
          expiresAt: '2026-12-31'
        }]}
        onNavigate={vi.fn()}
        onAddToCart={vi.fn()}
        onCopyCouponCode={onCopyCouponCode}
      />
    );

    expect(screen.getByText('15% off')).toBeInTheDocument();
    expect(screen.getByText('Minimum order $50.00')).toBeInTheDocument();
    expect(screen.getByText(/Valid through/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Copy code' }));
    await waitFor(() => expect(onCopyCouponCode).toHaveBeenCalledWith('WELCOME15'));
    expect(screen.getByRole('button', { name: 'Copied' })).toBeInTheDocument();
  });

  test('shows a helpful message if copying a promotion code fails', async () => {
    const onCopyCouponCode = vi.fn().mockRejectedValue(new Error('Clipboard unavailable'));
    render(
      <MarketplaceHomeView
        promotions={[{ couponId: 9, discountType: 'fixed', discountValue: 5, code: 'SAVE5' }]}
        onNavigate={vi.fn()}
        onAddToCart={vi.fn()}
        onCopyCouponCode={onCopyCouponCode}
      />
    );

    expect(screen.getByText('$5.00 off')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Copy code' }));
    expect(await screen.findByRole('status')).toHaveTextContent('Copy was unavailable');
  });

  test('submits a trimmed hero search using the existing product search route', () => {
    const onNavigate = vi.fn();
    render(<MarketplaceHomeView onNavigate={onNavigate} onAddToCart={vi.fn()} />);

    fireEvent.change(screen.getByRole('searchbox', { name: 'Search marketplace products' }), {
      target: { value: '  wireless headphones  ' }
    });
    fireEvent.submit(screen.getByRole('search'));

    expect(onNavigate).toHaveBeenCalledWith('/products?search=wireless%20headphones');
  });

  test('opens the products page when the hero search is empty', () => {
    const onNavigate = vi.fn();
    render(<MarketplaceHomeView onNavigate={onNavigate} onAddToCart={vi.fn()} />);

    fireEvent.submit(screen.getByRole('search'));

    expect(onNavigate).toHaveBeenCalledWith('/products');
  });

  test('shows the Discover stores action when enabled by either mode adapter', () => {
    const onNavigate = vi.fn();
    const { rerender } = render(<MarketplaceHomeView onNavigate={onNavigate} onAddToCart={vi.fn()} />);

    expect(screen.queryByRole('button', { name: 'Discover stores' })).not.toBeInTheDocument();
    rerender(<MarketplaceHomeView showDiscoverStores onNavigate={onNavigate} onAddToCart={vi.fn()} />);
    expect(screen.getByRole('button', { name: 'Discover stores' })).toBeInTheDocument();
  });

  test('uses category icons only when a category photo is missing or fails to load', () => {
    render(
      <MarketplaceHomeView
        categories={[
          { categoryId: 1, categoryName: 'Electronics' },
          { categoryId: 2, categoryName: 'Gaming', imageUrl: 'https://images.unsplash.com/broken-category.jpg' }
        ]}
        onNavigate={vi.fn()}
        onAddToCart={vi.fn()}
      />
    );

    const categoryImages = document.querySelectorAll('.market-category-image');
    expect(categoryImages[0].querySelector('svg')).toBeInTheDocument();
    expect(categoryImages[1].querySelector('svg')).not.toBeInTheDocument();

    fireEvent.error(categoryImages[1].querySelector('img'));
    expect(categoryImages[1].querySelector('svg')).toBeInTheDocument();
    expect(categoryImages[1].querySelector('img')).not.toBeInTheDocument();
  });

  test('shows loading, error and empty states without inventing content', () => {
    const { rerender } = render(<MarketplaceHomeView loading onNavigate={vi.fn()} onAddToCart={vi.fn()} />);
    expect(screen.getByText('Loading categories...')).toBeInTheDocument();
    rerender(<MarketplaceHomeView error="Marketplace unavailable" onNavigate={vi.fn()} onAddToCart={vi.fn()} />);
    expect(screen.getByRole('alert')).toHaveTextContent('Marketplace unavailable');
    expect(screen.getByText('No categories are available yet.')).toBeInTheDocument();
    expect(screen.queryByText('Meet our stores')).not.toBeInTheDocument();
  });
});
