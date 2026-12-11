// src/components/Cart.jsx

import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
    AlertCircle,
    Minus,
    Plus,
    RefreshCw,
    ShoppingCart,
    X
} from 'lucide-react';
import {
    isLoggedIn,
    getCart,
    updateQuantity,
    removeItem,
    clearCart
} from '../services/cartHelper';
import styles from './Cart.module.css';
import { IS_DEMO_MODE } from '../config/appConfig';
import DemoCustomerHeader from '../demo/DemoCustomerHeader';
import CustomerHeader from './CustomerHeader';
import CustomerFooter from './CustomerFooter';

function Cart() {
    const navigate = useNavigate();
    const [cartItems, setCartItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [actionError, setActionError] = useState('');
    const [updating, setUpdating] = useState(false);
    const [cartSummary, setCartSummary] = useState({
        subtotal: 0,
        shipping: 0,
        tax: 0,
        total: 0,
        itemCount: 0
    });

    const loggedIn = isLoggedIn();
    const demoMode = IS_DEMO_MODE;

    const fetchCart = useCallback(async (showLoading = true) => {
        if (showLoading) setLoading(true);
        setError('');
        try {
            const items = await getCart();
            setCartItems(items);
            const subtotal = Number(items.reduce((sum, item) => sum + Number(item.itemTotal || 0), 0).toFixed(2));
            const uniqueVendors = new Set(items.map(item => item.vendorId || item.vendorName));
            const shipping = Number((uniqueVendors.size * 5).toFixed(2));
            const tax = Number((subtotal * 0.10).toFixed(2));
            const total = Number((subtotal + shipping + tax).toFixed(2));
            const itemCount = items.reduce((sum, item) => sum + Number(item.quantity || 0), 0);
            setCartSummary({ subtotal, shipping, tax, total, itemCount });
        } catch (err) {
            console.error('Failed to fetch cart', err);
            setError('Failed to load cart. Please try again.');
        } finally {
            if (showLoading) setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchCart();
    }, [fetchCart]);

    const handleUpdateQuantity = async (cartId, newQuantity) => {
        if (newQuantity < 1) {
            await handleRemoveItem(cartId);
            return;
        }
        setUpdating(true);
        setActionError('');
        try {
            await updateQuantity(cartId, newQuantity);
            await fetchCart(false);
        } catch (err) {
            console.error('Failed to update quantity', err);
            setActionError(err.response?.data?.message || err.message || 'Failed to update quantity. Please try again.');
        } finally {
            setUpdating(false);
        }
    };

    const handleRemoveItem = async (cartId) => {
        setUpdating(true);
        setActionError('');
        try {
            await removeItem(cartId);
            await fetchCart(false);
        } catch (err) {
            console.error('Failed to remove item', err);
            setActionError(err.response?.data?.message || err.message || 'Failed to remove item. Please try again.');
        } finally {
            setUpdating(false);
        }
    };

    const handleClearCart = async () => {
        if (!window.confirm('Are you sure you want to clear your entire cart?')) return;
        setUpdating(true);
        setActionError('');
        try {
            await clearCart();
            await fetchCart(false);
        } catch (err) {
            console.error('Failed to clear cart', err);
            setActionError(err.response?.data?.message || err.message || 'Failed to clear cart. Please try again.');
        } finally {
            setUpdating(false);
        }
    };

    const handleProceedToCheckout = () => {
        if (cartItems.length === 0) {
            alert('Your cart is empty');
            return;
        }
        if (!loggedIn && !demoMode) {
            alert('Please log in to proceed with checkout.');
            navigate('/login', { state: { from: 'checkout' } });
            return;
        }
        navigate('/checkout');
    };

    const handleContinueShopping = () => navigate('/products');

    const groupedItems = cartItems.reduce((groups, item) => {
        const vendorKey = item.vendorId || item.vendorName;
        if (!groups[vendorKey]) {
            groups[vendorKey] = {
                vendorName: item.vendorName,
                vendorId: item.vendorId,
                items: []
            };
        }
        groups[vendorKey].items.push(item);
        return groups;
    }, {});

    if (loading) {
        return (
            <div className={styles['cart-container']}>
                {demoMode ? <DemoCustomerHeader /> : <CustomerHeader />}
                <main className={styles['cart-main'] + ' ' + styles['cart-main-loading']}>
                    <div className={styles['loading-state']} role="status" aria-live="polite">
                        <div className={styles['spinner']} aria-hidden="true"></div>
                        <p>Loading your cart...</p>
                    </div>
                </main>
                <CustomerFooter />
            </div>
        );
    }

    return (
        <div className={styles['cart-container']}>
            {demoMode ? <DemoCustomerHeader /> : <CustomerHeader />}

            <main className={styles['cart-main']}>
                <h2>Shopping Cart</h2>

                {!loggedIn && !demoMode && cartItems.length > 0 && (
                    <div className={styles['guest-banner']} role="status">
                        You're browsing as a guest. Your cart will be saved, but you'll need to
                        <Link to="/login">log in to check out</Link>.
                    </div>
                )}

                {error && cartItems.length > 0 && (
                    <div className={styles['cart-error']} role="alert">
                        <AlertCircle size={18} aria-hidden="true" />
                        <p>{error}</p>
                        <button type="button" onClick={() => fetchCart()} aria-label="Retry loading cart" title="Retry">
                            <RefreshCw size={16} aria-hidden="true" />
                        </button>
                    </div>
                )}
                {actionError && (
                    <div className={styles['cart-error']} role="alert">
                        <AlertCircle size={18} aria-hidden="true" />
                        <p>{actionError}</p>
                        <button type="button" onClick={() => setActionError('')} aria-label="Dismiss message" title="Dismiss">
                            <X size={16} aria-hidden="true" />
                        </button>
                    </div>
                )}

                {error && cartItems.length === 0 ? (
                    <div className={styles['cart-load-error']} role="alert">
                        <AlertCircle size={36} aria-hidden="true" />
                        <h3>We couldn't load your cart</h3>
                        <p>{error}</p>
                        <button type="button" className={styles['primary-action']} onClick={() => fetchCart()}>
                            <RefreshCw size={16} aria-hidden="true" />
                            Try Again
                        </button>
                    </div>
                ) : cartItems.length === 0 ? (
                    <div className={styles['empty-cart']}>
                        <div className={styles['empty-cart-icon']} aria-hidden="true">
                            <ShoppingCart size={44} strokeWidth={1.5} />
                        </div>
                        <h3>Your cart is empty</h3>
                        <p>Looks like you haven't added any items to your cart yet.</p>
                        <button type="button" onClick={handleContinueShopping} className={styles['shop-now-btn']}>
                            Start Shopping
                        </button>
                    </div>
                ) : (
                    <div className={styles['cart-content']}>
                        <div className={styles['cart-items-section']}>
                            {Object.values(groupedItems).map((group, idx) => (
                                <div key={group.vendorId || group.vendorName || idx} className={styles['vendor-group']}>
                                    <div className={styles['vendor-header']}>
                                        <h3>{group.vendorName || 'Marketplace seller'}</h3>
                                    </div>
                                    <div className={styles['items-list']}>
                                        <div className={styles['items-header']}>
                                            <span className={styles['col-product']}>Product</span>
                                            <span className={styles['col-price']}>Price</span>
                                            <span className={styles['col-quantity']}>Quantity</span>
                                            <span className={styles['col-total']}>Total</span>
                                            <span className={styles['col-action']}></span>
                                        </div>
                                        {group.items.map(item => {
                                            const stockQuantity = Number(item.stockQuantity ?? 0);
                                            const isOutOfStock = stockQuantity <= 0;
                                            const maximumReached = stockQuantity > 0 && Number(item.quantity) >= stockQuantity;

                                            return (
                                                <div key={item.cartId} className={styles['cart-item']}>
                                                    <div className={styles['item-product']}>
                                                        <Link
                                                            to={`/product/${item.productId}`}
                                                            className={styles['item-image']}
                                                            aria-label={`View ${item.productName}`}
                                                        >
                                                            {item.imageUrl ? (
                                                                <img src={item.imageUrl} alt="" />
                                                            ) : (
                                                                <div className={styles['no-image']}>No Image</div>
                                                            )}
                                                        </Link>
                                                        <div className={styles['item-details']}>
                                                            <h4 className={styles['item-name']}>
                                                                <Link to={`/product/${item.productId}`}>{item.productName}</Link>
                                                            </h4>
                                                            {item.categoryName && (
                                                                <p className={styles['item-category']}>{item.categoryName}</p>
                                                            )}
                                                            {item.variantName && <p className={styles['item-category']}>Option: {item.variantName}</p>}
                                                        </div>
                                                    </div>
                                                    <div className={styles['item-price']}>
                                                        <span className={Number(item.discountPercent || 0) > 0 ? styles['discounted-price'] : ''}>
                                                            ${(Number(item.price || 0) * (1 - Number(item.discountPercent || 0) / 100)).toFixed(2)}
                                                        </span>
                                                        {Number(item.discountPercent || 0) > 0 && (
                                                            <span className={styles['original-price']}>${Number(item.price || 0).toFixed(2)}</span>
                                                        )}
                                                    </div>
                                                    <div className={styles['item-quantity']}>
                                                        <div className={styles['quantity-controls']}>
                                                            <button
                                                                type="button"
                                                                onClick={() => handleUpdateQuantity(item.cartId, item.quantity - 1)}
                                                                disabled={updating}
                                                                aria-label={`Decrease quantity of ${item.productName}`}
                                                            >
                                                                <Minus size={14} aria-hidden="true" />
                                                            </button>
                                                            <span aria-live="polite">{item.quantity}</span>
                                                            <button
                                                                type="button"
                                                                onClick={() => handleUpdateQuantity(item.cartId, item.quantity + 1)}
                                                                disabled={updating || isOutOfStock || maximumReached}
                                                                aria-label={`Increase quantity of ${item.productName}`}
                                                            >
                                                                <Plus size={14} aria-hidden="true" />
                                                            </button>
                                                        </div>
                                                        {isOutOfStock && (
                                                            <span className={`${styles['stock-warning']} ${styles['stock-warning-danger']}`}>Currently out of stock</span>
                                                        )}
                                                        {!isOutOfStock && maximumReached && (
                                                            <span className={styles['stock-warning']}>Maximum available quantity reached</span>
                                                        )}
                                                    </div>
                                                    <div className={styles['item-total']}>
                                                        ${Number(item.itemTotal || 0).toFixed(2)}
                                                    </div>
                                                    <div className={styles['item-action']}>
                                                        <button
                                                            type="button"
                                                            className={styles['remove-btn']}
                                                            onClick={() => handleRemoveItem(item.cartId)}
                                                            disabled={updating}
                                                            aria-label={`Remove ${item.productName} from cart`}
                                                            title="Remove item"
                                                        >
                                                            <X size={17} aria-hidden="true" />
                                                        </button>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            ))}

                            {cartItems.length > 0 && (
                                <div className={styles['clear-cart-section']}>
                                    <button type="button" onClick={handleClearCart} className={styles['clear-cart-btn']} disabled={updating}>
                                        Clear Cart
                                    </button>
                                </div>
                            )}
                        </div>

                        <aside className={styles['order-summary']} aria-label="Order summary">
                            <h3>Order Summary</h3>
                            <div className={styles['summary-row']}>
                                <span>Subtotal ({cartSummary.itemCount} items)</span>
                                <span>${cartSummary.subtotal.toFixed(2)}</span>
                            </div>
                            <div className={styles['summary-row']}>
                                <span>Shipping</span>
                                <span>${cartSummary.shipping.toFixed(2)}</span>
                            </div>
                            <div className={styles['summary-row']}>
                                <span>Tax (10%)</span>
                                <span>${cartSummary.tax.toFixed(2)}</span>
                            </div>
                            <div className={styles['summary-row'] + ' ' + styles['total']}>
                                <span>Total</span>
                                <span>${cartSummary.total.toFixed(2)}</span>
                            </div>
                            <button
                                type="button"
                                className={styles['checkout-btn']}
                                onClick={handleProceedToCheckout}
                                disabled={updating || cartItems.length === 0}
                            >
                                {loggedIn || demoMode ? 'Proceed to Checkout' : 'Log in to Checkout'}
                            </button>
                            <button
                                type="button"
                                className={styles['continue-shopping-btn']}
                                onClick={handleContinueShopping}
                            >
                                Continue Shopping
                            </button>
                        </aside>
                    </div>
                )}
            </main>
            <CustomerFooter />
        </div>
    );
}

export default Cart;
