import { getDemoState } from '../demo/demoStorage';
import {
  getDemoWishlist, getDemoWishlistIds, toggleDemoWishlistItem,
  removeDemoWishlistItem, DEMO_WISHLIST_UPDATED_EVENT
} from '../demo/demoWishlistService';

const notify = () => window.dispatchEvent(new Event('sellpointWishlistUpdated'));

export const demoWishlistService = {
  getItems: async () => getDemoWishlist(getDemoState()),
  isSaved: async id => getDemoWishlistIds().includes(Number(id)),
  add: async id => {
    if (!getDemoWishlistIds().includes(Number(id))) {
      toggleDemoWishlistItem(id);
      notify();
    }
  },
  remove: async id => {
    removeDemoWishlistItem(id);
    notify();
  },
  toggle: async id => {
    toggleDemoWishlistItem(id);
    notify();
  }
};

export { DEMO_WISHLIST_UPDATED_EVENT };
