import api from './api';
import { IS_DEMO_MODE } from '../config/appConfig';
import { getDemoState } from '../demo/demoStorage';
import { getDemoWishlist, getDemoWishlistIds, toggleDemoWishlistItem, removeDemoWishlistItem } from '../demo/demoWishlistService';

export const WISHLIST_UPDATED_EVENT = 'sellpointWishlistUpdated';
export { DEMO_WISHLIST_UPDATED_EVENT } from '../demo/demoWishlistService';
const notify = () => window.dispatchEvent(new Event(WISHLIST_UPDATED_EVENT));

export const demoWishlistService = {
  getItems: async () => getDemoWishlist(getDemoState()),
  isSaved: async id => getDemoWishlistIds().includes(Number(id)),
  add: async id => {
    if (!getDemoWishlistIds().includes(Number(id))) { toggleDemoWishlistItem(id); notify(); }
  },
  remove: async id => { removeDemoWishlistItem(id); notify(); },
  toggle: async id => { toggleDemoWishlistItem(id); notify(); }
};

export const apiWishlistService = {
  getItems: async () => (await api.get('/wishlist')).data,
  isSaved: async id => Boolean((await api.get('/wishlist/' + id + '/status')).data.isSaved),
  add: async id => { await api.post('/wishlist/' + id); notify(); },
  remove: async id => { await api.delete('/wishlist/' + id); notify(); },
  toggle: async (id, saved) => saved ? apiWishlistService.remove(id) : apiWishlistService.add(id)
};

// Preserve the original mode-aware export for existing components.
export const wishlistService = IS_DEMO_MODE ? demoWishlistService : apiWishlistService;
