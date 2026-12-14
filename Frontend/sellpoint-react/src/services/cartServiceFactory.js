// Shared cart workflow and pricing rules. Mode-specific services provide
// their own storage key and, where needed, their API or Demo dependencies.
export const createCartService = ({
  mode,
  api,
  storageKey,
  versionKey = null,
  version = null,
  getDemoState = null,
  isPublicDemoProduct = null
}) => {
  const isDemo = mode === 'demo';
  const ensureStorageVersion = () => {
    if (!isDemo || !versionKey || !version) return;
    if (localStorage.getItem(versionKey) !== version) {
      localStorage.removeItem(storageKey);
      localStorage.setItem(versionKey, version);
    }
  };

  const isLoggedIn = () => !isDemo && !!localStorage.getItem('token');

  const readGuestCart = () => {
    try {
      ensureStorageVersion();
      const raw = localStorage.getItem(storageKey);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  };

  const writeGuestCart = items => {
    ensureStorageVersion();
    localStorage.setItem(storageKey, JSON.stringify(items));
    window.dispatchEvent(new Event('cartUpdated'));
  };

  const toGuestItem = (product, quantity, variant = null) => {
    const discount = product.discountPercent || 0;
    const basePrice = Number(variant?.price ?? product.price);
    const unitPrice = basePrice * (1 - discount / 100);
    return {
      cartId: variant ? `${product.productId}:${variant.variantId}` : product.productId,
      productId: product.productId,
      variantId: variant?.variantId ?? null,
      variantName: variant?.variantName ?? null,
      variantOptions: variant?.options ?? null,
      productName: product.productName,
      price: basePrice,
      discountPercent: discount,
      imageUrl: product.imageUrl || null,
      quantity,
      vendorName: product.businessName || product.vendorName || 'Unknown Vendor',
      vendorId: product.vendorId,
      stockQuantity: variant?.stockQuantity ?? product.stockQuantity ?? 999,
      categoryName: product.categoryName || null,
      itemTotal: unitPrice * quantity
    };
  };

  const recalcItem = item => {
    const discount = item.discountPercent || 0;
    item.itemTotal = item.price * (1 - discount / 100) * item.quantity;
    return item;
  };

  const getCart = async () => {
    if (isLoggedIn()) {
      const response = await api.get('/cart');
      return response.data.items || [];
    }
    return readGuestCart();
  };

  const addToCart = async (product, quantity = 1, selectedVariant = null) => {
    let variant = selectedVariant;
    if (isDemo) {
      if (!product || !isPublicDemoProduct(getDemoState(), product)) {
        throw new Error('This product is currently unavailable.');
      }
      if (Array.isArray(product.variants) && product.variants.length) {
        variant = product.variants.find(item => Number(item.variantId) === Number(selectedVariant?.variantId));
        if (!variant) throw new Error('Please select a product option.');
      }
    }
    if (!Number.isInteger(quantity) || quantity < 1) throw new Error('Choose a valid quantity.');

    if (!isLoggedIn()) {
      const availableStock = Number(variant?.stockQuantity ?? product?.stockQuantity ?? 999);
      if (availableStock <= 0) throw new Error('This product is currently out of stock.');
      const cartId = variant ? `${product.productId}:${variant.variantId}` : product.productId;
      const existingItem = readGuestCart().find(item =>
        item.cartId === cartId || (!variant && item.productId === product.productId && !item.variantId)
      );
      const requestedQuantity = Number(existingItem?.quantity || 0) + quantity;
      if (requestedQuantity > availableStock) throw new Error(`Only ${availableStock} unit(s) are available.`);
    }

    if (isLoggedIn()) {
      await api.post('/cart/add', { productId: product.productId, quantity });
      window.dispatchEvent(new Event('cartUpdated'));
      return;
    }

    const items = readGuestCart();
    const newItem = toGuestItem(product, quantity, isDemo ? variant : null);
    const existing = items.find(item => item.cartId === newItem.cartId);
    if (existing) {
      existing.quantity += quantity;
      recalcItem(existing);
    } else {
      items.push(newItem);
    }
    writeGuestCart(items);
  };

  const updateQuantity = async (cartIdOrProductId, newQuantity) => {
    if (isLoggedIn()) {
      if (newQuantity < 1) await api.delete(`/cart/${cartIdOrProductId}`);
      else await api.put(`/cart/${cartIdOrProductId}`, { quantity: newQuantity });
      window.dispatchEvent(new Event('cartUpdated'));
      return;
    }
    let items = readGuestCart();
    if (newQuantity < 1) {
      items = items.filter(item => item.cartId !== cartIdOrProductId && item.productId !== cartIdOrProductId);
    } else {
      const item = items.find(entry => entry.cartId === cartIdOrProductId || entry.productId === cartIdOrProductId);
      if (item) {
        const availableStock = Number(item.stockQuantity ?? 0);
        if (newQuantity > availableStock) throw new Error(`Only ${availableStock} unit(s) are available.`);
        item.quantity = newQuantity;
        recalcItem(item);
      }
    }
    writeGuestCart(items);
  };

  const removeItem = async cartIdOrProductId => {
    if (isLoggedIn()) {
      await api.delete(`/cart/${cartIdOrProductId}`);
      window.dispatchEvent(new Event('cartUpdated'));
      return;
    }
    writeGuestCart(readGuestCart().filter(item =>
      item.cartId !== cartIdOrProductId && item.productId !== cartIdOrProductId
    ));
  };

  const clearCart = async () => {
    if (isLoggedIn()) {
      await api.delete('/cart/clear');
      window.dispatchEvent(new Event('cartUpdated'));
      return;
    }
    writeGuestCart([]);
  };

  const getGuestCartCount = () => readGuestCart().reduce((sum, item) => sum + item.quantity, 0);

  const mergeGuestCartToServer = async () => {
    if (isDemo || !isLoggedIn()) return;
    const items = readGuestCart();
    if (!items.length) return;
    try {
      for (const item of items) {
        await api.post('/cart/add', { productId: item.productId, quantity: item.quantity });
      }
      localStorage.removeItem(storageKey);
      window.dispatchEvent(new Event('cartUpdated'));
    } catch (error) {
      console.error('Failed to merge guest cart:', error);
    }
  };

  return { isLoggedIn, getCart, addToCart, updateQuantity, removeItem, clearCart, getGuestCartCount, mergeGuestCartToServer };
};
