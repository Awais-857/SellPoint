import { getDemoState } from '../demo/demoStorage';
import { getPublicDemoStores } from '../demo/demoStoreService';

export const demoStoreService = {
  getStores: async () => getPublicDemoStores(getDemoState()),
  getStore: async id => getPublicDemoStores(getDemoState())
    .find(store => Number(store.vendorId) === Number(id)) || null
};

export default demoStoreService;
