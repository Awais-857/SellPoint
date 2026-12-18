import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import VendorProductsView from './VendorProductsView';

const categories = [{ categoryId: 1, categoryName: 'Electronics' }];
const product = {
  productId: 1001, productName: 'Desk Lamp', categoryId: 1, categoryName: 'Electronics',
  price: 25, stockQuantity: 5, discountPercent: 0, sku: 'LAMP-01',
  isActive: true, moderationStatus: 'Approved',
  variants: [{ variantId: 11, variantName: 'Black', stockQuantity: 2 }]
};

describe('VendorProductsView', () => {
  it('renders product information and invokes the shared save callback for a new listing', async () => {
    const onSave = vi.fn().mockResolvedValue(undefined);
    render(<VendorProductsView products={[product]} categories={categories} onSave={onSave} mode="api"/>);

    expect(screen.getByText('Desk Lamp')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /add product/i }));
    fireEvent.change(screen.getByLabelText(/product name/i), { target: { value: 'USB Hub' } });
    fireEvent.change(screen.getByLabelText(/category/i), { target: { value: '1' } });
    fireEvent.change(screen.getByLabelText(/price \(usd\)/i), { target: { value: '18.50' } });
    fireEvent.change(screen.getByLabelText(/stock quantity/i), { target: { value: '8' } });
    fireEvent.click(screen.getByRole('button', { name: /save product/i }));

    await waitFor(() => expect(onSave).toHaveBeenCalledWith(expect.objectContaining({
      productName: 'USB Hub', categoryId: '1', price: '18.50', stockQuantity: '8'
    }), null));
  });

  it('keeps variant inventory controls exclusive to Demo Mode', () => {
    const { rerender } = render(<VendorProductsView products={[product]} categories={categories} mode="api" onSave={vi.fn()}/>);
    expect(screen.queryByRole('button', { name: /stock/i })).toBeNull();

    rerender(<VendorProductsView products={[product]} categories={categories} mode="demo" onSave={vi.fn()} onManageStock={vi.fn()}/>);
    expect(screen.getByRole('button', { name: /stock/i })).toBeTruthy();
  });

  it('shows the Demo moderation state and opens the variant stock editor', () => {
    const onManageStock = vi.fn();
    render(<VendorProductsView products={[product]} categories={categories} mode="demo" onSave={vi.fn()} onManageStock={onManageStock}/>);
    expect(screen.getByText('Approved')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /stock/i }));
    expect(onManageStock).toHaveBeenCalledWith(product);
  });

  it('keeps the product form and stock editor mutually exclusive above the product list', () => {
    const Harness = () => {
      const [stockProductId, setStockProductId] = React.useState(null);
      return <VendorProductsView products={[product]} categories={categories} mode="demo"
        stockProductId={stockProductId} stockDraft={{ 11: '2' }}
        onSave={vi.fn()} onManageStock={item => setStockProductId(item.productId)}
        onCloseStock={() => setStockProductId(null)} onStockDraftChange={vi.fn()}/>;
    };
    render(<Harness/>);

    fireEvent.click(screen.getByRole('button', { name: /^edit$/i }));
    expect(screen.getByRole('heading', { name: 'Edit product' })).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /stock/i }));
    expect(screen.queryByRole('heading', { name: 'Edit product' })).toBeNull();

    const stockPanel = screen.getByRole('heading', { name: 'Manage option inventory' }).closest('section');
    const productList = screen.getByRole('region', { name: 'Your products' });
    expect(stockPanel.compareDocumentPosition(productList) & 4).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /^edit$/i }));
    expect(screen.queryByRole('heading', { name: 'Manage option inventory' })).toBeNull();
    expect(screen.getByRole('heading', { name: 'Edit product' })).toBeTruthy();
  });

});
