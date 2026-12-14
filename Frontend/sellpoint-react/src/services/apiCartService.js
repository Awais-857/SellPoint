import api from './api';
import { createCartService } from './cartServiceFactory';

export const apiCartService = createCartService({
  mode: 'api',
  api,
  storageKey: 'guestCart'
});

export const { isLoggedIn, getCart, addToCart, updateQuantity, removeItem, clearCart, getGuestCartCount, mergeGuestCartToServer } = apiCartService;
export default apiCartService;
