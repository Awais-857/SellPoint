// src/services/cartHelper.js
import api from './api';
import { IS_DEMO_MODE } from '../config/appConfig';
import { isPublicDemoProduct } from './catalogService';
import { getDemoState } from '../demo/demoStorage';

const GUEST_CART_KEY = IS_DEMO_MODE ? 'sellpoint_demo_cart_v1' : 'guestCart';
const DEMO_CART_VERSION_KEY = 'sellpoint_demo_cart_version_v1';
const DEMO_CART_VERSION = '2';

const ensureDemoCartVersion = () => {
    if (!IS_DEMO_MODE) return;
    if (localStorage.getItem(DEMO_CART_VERSION_KEY) !== DEMO_CART_VERSION) {
        localStorage.removeItem(GUEST_CART_KEY);
        localStorage.setItem(DEMO_CART_VERSION_KEY, DEMO_CART_VERSION);
    }
};

// Demo sessions never use the real JWT or server cart, even if this browser
// also contains credentials from a separate full-stack session.
export const isLoggedIn = () => !IS_DEMO_MODE && !!localStorage.getItem('token');

// ---------- Guest storage helpers ----------
const readGuestCart = () => {
    try {
        ensureDemoCartVersion();
        const raw = localStorage.getItem(GUEST_CART_KEY);
        return raw ? JSON.parse(raw) : [];
    } catch {
        return [];
    }
};

const writeGuestCart = (items) => {
    ensureDemoCartVersion();
    localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
    // Notify any listener (e.g. header badge, cart page)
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

const recalcItem = (item) => {
    const discount = item.discountPercent || 0;
    const unitPrice = item.price * (1 - discount / 100);
    item.itemTotal = unitPrice * item.quantity;
    return item;
};

// ---------- Public API ----------

export const getCart = async () => {
    if (isLoggedIn()) {
        const res = await api.get('/cart');
        return res.data.items || [];
    }
    return readGuestCart();
};

export const addToCart = async (product, quantity = 1, selectedVariant = null) => {
    let variant = selectedVariant;
    if (IS_DEMO_MODE) {
        if (!product || !isPublicDemoProduct(getDemoState(), product)) {
            throw new Error('This product is currently unavailable.');
        }
        if (Array.isArray(product.variants) && product.variants.length) {
            variant = product.variants.find(item => Number(item.variantId) === Number(selectedVariant?.variantId));
            if (!variant) throw new Error('Please select a product option.');
        }
    }

    if (!Number.isInteger(quantity) || quantity < 1) {
        throw new Error('Choose a valid quantity.');
    }

    // Guest carts are local in both modes. Logged-in API carts are checked by SQL Server.
    if (!isLoggedIn()) {
        const availableStock = Number(variant?.stockQuantity ?? product?.stockQuantity ?? 999);
        if (availableStock <= 0) throw new Error('This product is currently out of stock.');
        const cartId = variant ? `${product.productId}:${variant.variantId}` : product.productId;
        const existingItem = readGuestCart().find(item => item.cartId === cartId || (!variant && item.productId === product.productId && !item.variantId));
        const requestedQuantity = Number(existingItem?.quantity || 0) + quantity;
        if (requestedQuantity > availableStock) {
            throw new Error(`Only ${availableStock} unit(s) are available.`);
        }
    }

    if (isLoggedIn()) {
        await api.post('/cart/add', { productId: product.productId, quantity });
        window.dispatchEvent(new Event('cartUpdated'));
        return;
    }

    const items = readGuestCart();
    const newItem = toGuestItem(product, quantity, IS_DEMO_MODE ? variant : null);
    const existing = items.find(item => item.cartId === newItem.cartId);
    if (existing) {
        existing.quantity += quantity;   // (A) increment like Amazon
        recalcItem(existing);
    } else {
        items.push(newItem);
    }
    writeGuestCart(items);
};

export const updateQuantity = async (cartIdOrProductId, newQuantity) => {
    if (isLoggedIn()) {
        if (newQuantity < 1) {
            await api.delete(`/cart/${cartIdOrProductId}`);
        } else {
            await api.put(`/cart/${cartIdOrProductId}`, { quantity: newQuantity });
        }
        window.dispatchEvent(new Event('cartUpdated'));
        return;
    }

    let items = readGuestCart();
    if (newQuantity < 1) {
        items = items.filter(i => i.cartId !== cartIdOrProductId && i.productId !== cartIdOrProductId);
    } else {
        const item = items.find(i => i.cartId === cartIdOrProductId || i.productId === cartIdOrProductId);
        if (item) {
            const availableStock = Number(item.stockQuantity ?? 0);
            if (newQuantity > availableStock) {
                throw new Error(`Only ${availableStock} unit(s) are available.`);
            }
            item.quantity = newQuantity;
            recalcItem(item);
        }
    }
    writeGuestCart(items);
};

export const removeItem = async (cartIdOrProductId) => {
    if (isLoggedIn()) {
        await api.delete(`/cart/${cartIdOrProductId}`);
        window.dispatchEvent(new Event('cartUpdated'));
        return;
    }
    const items = readGuestCart().filter(i => i.cartId !== cartIdOrProductId && i.productId !== cartIdOrProductId);
    writeGuestCart(items);
};

export const clearCart = async () => {
    if (isLoggedIn()) {
        await api.delete('/cart/clear');
        window.dispatchEvent(new Event('cartUpdated'));
        return;
    }
    writeGuestCart([]);
};

export const getGuestCartCount = () => {
    return readGuestCart().reduce((sum, i) => sum + i.quantity, 0);
};

/**
 * Called right after a successful login.
 * Pushes each guest-cart item to the server, then clears localStorage.
 */
export const mergeGuestCartToServer = async () => {
    if (IS_DEMO_MODE || !isLoggedIn()) return;
    const items = readGuestCart();
    if (items.length === 0) return;

    try {
        for (const item of items) {
            await api.post('/cart/add', {
                productId: item.productId,
                quantity: item.quantity
            });
        }
        localStorage.removeItem(GUEST_CART_KEY);
        window.dispatchEvent(new Event('cartUpdated'));
    } catch (err) {
        console.error('Failed to merge guest cart:', err);
        // Leave the guest cart in place so the user can retry later.
    }
};