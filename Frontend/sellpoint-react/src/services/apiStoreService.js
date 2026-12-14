import api from './api';

export const apiStoreService = {
  getStores: async () => (await api.get('/stores')).data,
  getStore: async id => (await api.get('/stores/' + id)).data
};

export default apiStoreService;
