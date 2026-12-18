import { beforeEach, describe, expect, test, vi } from 'vitest';
import api from './api';
import { apiCatalogService } from './apiCatalogService';

vi.mock('./api', () => ({ default: { get: vi.fn() } }));

describe('apiCatalogService', () => {
  beforeEach(() => vi.clearAllMocks());

  test('uses the API client for product lists and forwards filters', async () => {
    const response = { data: { products: [], totalCount: 0, totalPages: 1 } };
    api.get.mockResolvedValue(response);
    const filters = { pageNumber: 2, pageSize: 8 };
    await expect(apiCatalogService.listProducts(filters)).resolves.toBe(response.data);
    expect(api.get).toHaveBeenCalledWith('/products', { params: filters });
  });

  test('uses the existing API routes for product details, categories and reviews', async () => {
    api.get.mockResolvedValue({ data: [] });
    await apiCatalogService.getProductById(12);
    await apiCatalogService.getCategories();
    await apiCatalogService.getProductReviews(12);
    expect(api.get).toHaveBeenNthCalledWith(1, '/products/12');
    expect(api.get).toHaveBeenNthCalledWith(2, '/categories');
    expect(api.get).toHaveBeenNthCalledWith(3, '/products/12/reviews');
  });
});
