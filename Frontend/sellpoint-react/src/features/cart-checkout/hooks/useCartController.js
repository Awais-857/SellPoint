import { useCallback, useEffect, useMemo, useState } from 'react';

const calculateSummary = items => {
  const subtotal = Number(items.reduce((sum, item) => sum + Number(item.itemTotal || 0), 0).toFixed(2));
  const uniqueVendors = new Set(items.map(item => item.vendorId || item.vendorName));
  const shipping = Number((uniqueVendors.size * 5).toFixed(2));
  const tax = Number((subtotal * 0.10).toFixed(2));
  const total = Number((subtotal + shipping + tax).toFixed(2));
  const itemCount = items.reduce((sum, item) => sum + Number(item.quantity || 0), 0);
  return { subtotal, shipping, tax, total, itemCount };
};

export default function useCartController(cartService) {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [updating, setUpdating] = useState(false);

  const refreshCart = useCallback(async (showLoading = true) => {
    if (showLoading) setLoading(true);
    setError('');
    try {
      const items = await cartService.getCart();
      setCartItems(items);
    } catch (err) {
      console.error('Failed to fetch cart', err);
      setError('Failed to load cart. Please try again.');
    } finally {
      if (showLoading) setLoading(false);
    }
  }, [cartService]);

  useEffect(() => {
    refreshCart();
  }, [refreshCart]);

  const runCartAction = useCallback(async (action, failureMessage) => {
    setUpdating(true);
    setActionError('');
    try {
      await action();
      await refreshCart(false);
    } catch (err) {
      console.error(failureMessage, err);
      setActionError(err.response?.data?.message || err.message || failureMessage);
    } finally {
      setUpdating(false);
    }
  }, [refreshCart]);

  const updateQuantity = useCallback(async (cartId, newQuantity) => {
    if (newQuantity < 1) {
      await runCartAction(() => cartService.removeItem(cartId), 'Failed to remove item. Please try again.');
      return;
    }
    await runCartAction(() => cartService.updateQuantity(cartId, newQuantity), 'Failed to update quantity. Please try again.');
  }, [cartService, runCartAction]);

  const removeItem = useCallback(cartId => (
    runCartAction(() => cartService.removeItem(cartId), 'Failed to remove item. Please try again.')
  ), [cartService, runCartAction]);

  const clearCart = useCallback(() => (
    runCartAction(() => cartService.clearCart(), 'Failed to clear cart. Please try again.')
  ), [cartService, runCartAction]);

  const cartSummary = useMemo(() => calculateSummary(cartItems), [cartItems]);
  const groupedItems = useMemo(() => cartItems.reduce((groups, item) => {
    const vendorKey = item.vendorId || item.vendorName;
    if (!groups[vendorKey]) {
      groups[vendorKey] = { vendorName: item.vendorName, vendorId: item.vendorId, items: [] };
    }
    groups[vendorKey].items.push(item);
    return groups;
  }, {}), [cartItems]);

  return {
    cartItems, groupedItems, cartSummary, loading, error, actionError, updating,
    refreshCart, updateQuantity, removeItem, clearCart, dismissActionError: () => setActionError('')
  };
}
