import api from './api';

export const WISHLIST_UPDATED_EVENT = 'sellpointWishlistUpdated';
const notify = () => window.dispatchEvent(new Event(WISHLIST_UPDATED_EVENT));

export const apiWishlistService = {
  getItems: async () => (await api.get('/wishlist')).data,
  isSaved: async id => Boolean((await api.get('/wishlist/' + id + '/status')).data.isSaved),
  add: async id => { await api.post('/wishlist/' + id); notify(); },
  remove: async id => { await api.delete('/wishlist/' + id); notify(); },
  toggle: async (id, saved) => saved ? apiWishlistService.remove(id) : apiWishlistService.add(id)
};
