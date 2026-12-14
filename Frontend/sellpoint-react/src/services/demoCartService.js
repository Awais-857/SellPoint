import { getDemoState } from '../demo/demoStorage';
import { isPublicDemoProduct } from './demoCatalogService';
import { createCartService } from './cartServiceFactory';

export const demoCartService = createCartService({
  mode: 'demo',
  storageKey: 'sellpoint_demo_cart_v1',
  versionKey: 'sellpoint_demo_cart_version_v1',
  version: '2',
  getDemoState,
  isPublicDemoProduct
});

export const { getCart, addToCart, updateQuantity, removeItem, clearCart, getGuestCartCount } = demoCartService;
export default demoCartService;
