import React from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, test, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import MarketplaceHomeView from './MarketplaceHomeView';

describe('MarketplaceHomeView', () => {
  test('renders the homepage sections and delegates navigation to its adapter', () => {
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
    fireEvent.click(screen.getByRole('button', { name: /Electronics/ }));
    expect(onNavigate).toHaveBeenCalledWith('/products?category=7');
    fireEvent.click(screen.getByRole('button', { name: 'Discover stores' }));
    expect(onNavigate).toHaveBeenCalledWith('/stores');
    fireEvent.click(screen.getByRole('button', { name: /Visit Sample Store/ }));
    expect(onNavigate).toHaveBeenCalledWith('/store/11');
    expect(screen.getByText('SAVE10')).toBeInTheDocument();
    expect(screen.getByText('Customer footer')).toBeInTheDocument();
  });

  test('uses real featured products in the hero and navigates to their details', () => {
    const onNavigate = vi.fn();
    render(
      <MemoryRouter>
        <MarketplaceHomeView
          featuredProducts={[
            { productId: 31, productName: 'Wireless Headphones', price: 49.99, imageUrl: 'https://images.unsplash.com/headphones.jpg' },
            { productId: 32, productName: 'Desk Lamp', price: 24.5, imageUrl: '' },
            { productId: 33, productName: 'Travel Mug', price: 12 }
          ]}
          stores={[{ id: 9, name: 'Nova Tech Store', description: 'Everyday technology', productCount: 6, logoUrl: '' }]}
          onNavigate={onNavigate}
          onAddToCart={vi.fn()}
        />
      </MemoryRouter>
    );

    const heroShowcase = screen.getByRole('group', { name: 'Featured marketplace products and seller' });
    expect(within(heroShowcase).getByRole('button', { name: 'View Wireless Headphones' })).toHaveClass('market-hero-product-featured');
    expect(within(heroShowcase).getByRole('button', { name: 'View Desk Lamp' })).toHaveClass('market-hero-product-secondary');
    expect(within(heroShowcase).getByRole('button', { name: 'View Travel Mug' })).toBeInTheDocument();
    expect(within(heroShowcase).getByText('$49.99')).toBeInTheDocument();
    expect(within(heroShowcase).getByText('SELLER SPOTLIGHT')).toBeInTheDocument();
    expect(within(heroShowcase).getByText('Nova Tech Store')).toBeInTheDocument();
    expect(within(heroShowcase).getByText('6 available products')).toBeInTheDocument();
    fireEvent.click(within(heroShowcase).getByRole('button', { name: 'View Wireless Headphones' }));
    expect(onNavigate).toHaveBeenCalledWith('/product/31');
    fireEvent.click(within(heroShowcase).getByRole('button', { name: 'Discover Nova Tech Store' }));
    expect(onNavigate).toHaveBeenCalledWith('/store/9');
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
    expect(screen.getByText('Explore the marketplace')).toBeInTheDocument();
    expect(screen.queryByText('Meet our stores')).not.toBeInTheDocument();
    expect(screen.queryByText('SELLER SPOTLIGHT')).not.toBeInTheDocument();
  });
});
