import { IS_DEMO_MODE } from '../config/appConfig';
import { apiWishlistService, WISHLIST_UPDATED_EVENT } from './apiWishlistService';
import { demoWishlistService, DEMO_WISHLIST_UPDATED_EVENT } from './demoWishlistService';

// Keep the original mode-aware facade for components that still use this import.
export { apiWishlistService, demoWishlistService, WISHLIST_UPDATED_EVENT, DEMO_WISHLIST_UPDATED_EVENT };
export const wishlistService = IS_DEMO_MODE ? demoWishlistService : apiWishlistService;
