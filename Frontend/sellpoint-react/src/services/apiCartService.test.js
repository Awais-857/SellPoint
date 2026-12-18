import { beforeEach, describe, expect, test, vi } from 'vitest';
import api from './api';
import { addToCart, getCart, updateQuantity, removeItem, clearCart } from './apiCartService';

vi.mock('./api', () => ({
  default: { get: vi.fn(), post: vi.fn(), put: vi.fn(), delete: vi.fn() }
}));

describe('apiCartService', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  test('uses the server cart for an authenticated customer', async () => {
    localStorage.setItem('token', 'test-token');
    api.get.mockResolvedValue({ data: { items: [{ cartId: 1 }] } });
    await expect(getCart()).resolves.toEqual([{ cartId: 1 }]);
    expect(api.get).toHaveBeenCalledWith('/cart');
  });

  test('keeps guest cart operations local without calling the API', async () => {
    await addToCart({ productId: 8, productName: 'Desk Lamp', price: 20, stockQuantity: 3 }, 1);
    await expect(getCart()).resolves.toMatchObject([{ productId: 8, quantity: 1, itemTotal: 20 }]);
    await updateQuantity(8, 2);
    await removeItem(8);
    await clearCart();
    expect(api.get).not.toHaveBeenCalled();
    expect(api.post).not.toHaveBeenCalled();
    expect(api.put).not.toHaveBeenCalled();
    expect(api.delete).not.toHaveBeenCalled();
    expect(await getCart()).toEqual([]);
  });

  test('uses the API for authenticated cart mutations', async () => {
    localStorage.setItem('token', 'test-token');
    await addToCart({ productId: 8 }, 1);
    await updateQuantity(5, 2);
    await removeItem(5);
    await clearCart();
    expect(api.post).toHaveBeenCalledWith('/cart/add', { productId: 8, quantity: 1 });
    expect(api.put).toHaveBeenCalledWith('/cart/5', { quantity: 2 });
    expect(api.delete).toHaveBeenNthCalledWith(1, '/cart/5');
    expect(api.delete).toHaveBeenNthCalledWith(2, '/cart/clear');
  });
});
