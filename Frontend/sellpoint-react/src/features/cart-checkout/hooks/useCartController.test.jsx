import { describe, expect, test, vi } from 'vitest';
import { renderHook, waitFor, act } from '@testing-library/react';
import useCartController from './useCartController';

const item = {
  cartId: 1, productId: 1, productName: 'Test product', price: 20,
  quantity: 2, itemTotal: 40, vendorId: 10, vendorName: 'Test store'
};

function createService(items = [item]) {
  return {
    getCart: vi.fn().mockResolvedValue(items),
    updateQuantity: vi.fn().mockResolvedValue(undefined),
    removeItem: vi.fn().mockResolvedValue(undefined),
    clearCart: vi.fn().mockResolvedValue(undefined)
  };
}

describe('useCartController', () => {
  test('loads cart data and calculates the summary outside the view', async () => {
    const service = createService();
    const { result } = renderHook(() => useCartController(service));

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(service.getCart).toHaveBeenCalledOnce();
    expect(result.current.cartItems).toHaveLength(1);
    expect(result.current.cartSummary).toEqual({
      subtotal: 40, shipping: 5, tax: 4, total: 49, itemCount: 2
    });
    expect(result.current.groupedItems[10].items).toHaveLength(1);
  });

  test('runs quantity updates through the supplied cart service and refreshes data', async () => {
    const service = createService();
    const { result } = renderHook(() => useCartController(service));

    await waitFor(() => expect(result.current.loading).toBe(false));
    await act(async () => {
      await result.current.updateQuantity(1, 3);
    });

    expect(service.updateQuantity).toHaveBeenCalledWith(1, 3);
    expect(service.getCart).toHaveBeenCalledTimes(2);
  });

  test('exposes a retryable load error when cart loading fails', async () => {
    const service = createService();
    service.getCart.mockRejectedValue(new Error('network unavailable'));
    const { result } = renderHook(() => useCartController(service));

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.error).toBe('Failed to load cart. Please try again.');
    expect(result.current.cartItems).toEqual([]);
  });
});
