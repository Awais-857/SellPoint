import api from './api';

export const apiCatalogService = {
  async listProducts(filters = {}) {
    const response = await api.get('/products', { params: filters });
    return response.data;
  },
  async getProductById(id) {
    const response = await api.get(`/products/${id}`);
    return response.data;
  },
  async getCategories() {
    const response = await api.get('/categories');
    return response.data;
  },
  async getProductReviews(id) {
    const response = await api.get(`/products/${id}/reviews`);
    return response.data;
  }
};

export default apiCatalogService;
