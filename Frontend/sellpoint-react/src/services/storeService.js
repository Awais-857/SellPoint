import api from './api';
import { IS_DEMO_MODE } from '../config/appConfig';
import { getDemoState } from '../demo/demoStorage';
import { getPublicDemoStores } from '../demo/demoStoreService';
const demo = { getStores: async () => getPublicDemoStores(getDemoState()), getStore: async id => getPublicDemoStores(getDemoState()).find(store => Number(store.vendorId) === Number(id)) || null };
const apiMode = { getStores: async () => (await api.get('/stores')).data, getStore: async id => (await api.get('/stores/' + id)).data };
export const storeService = IS_DEMO_MODE ? demo : apiMode;
