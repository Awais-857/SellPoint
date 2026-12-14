import { IS_DEMO_MODE } from '../config/appConfig';
import { apiCartService } from './apiCartService';
import { demoCartService } from './demoCartService';

// Compatibility facade for older consumers. New feature adapters should
// import apiCartService or demoCartService directly.
export { apiCartService, demoCartService };
export const cartService = IS_DEMO_MODE ? demoCartService : apiCartService;
export const isLoggedIn = cartService.isLoggedIn;
export const getCart = cartService.getCart;
export const addToCart = cartService.addToCart;
export const updateQuantity = cartService.updateQuantity;
export const removeItem = cartService.removeItem;
export const clearCart = cartService.clearCart;
export const getGuestCartCount = cartService.getGuestCartCount;
export const mergeGuestCartToServer = cartService.mergeGuestCartToServer || apiCartService.mergeGuestCartToServer;
export default cartService;
