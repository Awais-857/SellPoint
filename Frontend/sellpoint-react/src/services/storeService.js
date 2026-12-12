import api from './api';
import { IS_DEMO_MODE } from '../config/appConfig';
import { getDemoState } from '../demo/demoStorage';
import { getPublicDemoStores } from '../demo/demoStoreService';

const demoStoreService = {
  getStores: async () => getPublicDemoStores(getDemoState()),
  getStore: async id => getPublicDemoStores(getDemoState())
    .find(store => Number(store.vendorId) === Number(id)) || null
};

export const apiStoreService = {
  getStores: async () => (await api.get('/stores')).data,
  getStore: async id => (await api.get('/stores/' + id)).data
};

// Keep the existing mode-aware service export for older consumers.
export const storeService = IS_DEMO_MODE ? demoStoreService : apiStoreService;
export { demoStoreService };
