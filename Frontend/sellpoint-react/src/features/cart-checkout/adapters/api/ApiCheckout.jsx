// src/components/Checkout.jsx
import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { apiCatalogService } from '../../../../services/apiCatalogService';
import api from '../../../../services/api';
import styles from '../../views/Checkout.module.css';
import CustomerHeader from '../../../../components/CustomerHeader';
import CustomerFooter from '../../../../components/CustomerFooter';

function ApiCheckout() {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const buyNowProductId = Number(searchParams.get('buyNow')) || 0;
    const buyNowQuantity = Math.max(1, Math.min(99, Number(searchParams.get('quantity')) || 1));
    const [cartItems, setCartItems] = useState([]);
    const [addresses, setAddresses] = useState([]);
    const [selectedAddressId, setSelectedAddressId] = useState('');
    const [showAddressForm, setShowAddressForm] = useState(false);
    const [loading, setLoading] = useState(true);
    const [placingOrder, setPlacingOrder] = useState(false);
    const [savingAddress, setSavingAddress] = useState(false);
    const [error, setError] = useState('');
    const [cartSummary, setCartSummary] = useState({
        subtotal: 0,
        shipping: 0,
        tax: 0,
        total: 0,
        itemCount: 0,
        vendorCount: 0
    });

    // New Address Form
    const [newAddress, setNewAddress] = useState({
        addressLine1: '',
        addressLine2: '',
        city: '',
        state: '',
        zipCode: '',
        country: 'Pakistan',
        isDefault: false
    });

    // API Mode currently supports Cash on Delivery until a payment gateway is integrated.


    const fetchCheckoutData = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
        if (buyNowProductId) {
            const product = await apiCatalogService.getProductById(buyNowProductId);
            if (!product || Number(product.stockQuantity) < buyNowQuantity) throw new Error('This product is no longer available in the requested quantity.');
            const unitPrice = Number(product.price) * (1 - Number(product.discountPercent || 0) / 100);
            const item = {
                cartId: product.productId, productId: product.productId, productName: product.productName,
                price: Number(product.price), discountPercent: Number(product.discountPercent || 0),
                imageUrl: product.imageUrl || null, quantity: buyNowQuantity, vendorName: product.businessName,
                vendorId: product.vendorId, stockQuantity: product.stockQuantity,
                itemTotal: Number((unitPrice * buyNowQuantity).toFixed(2))
            };
            setCartItems([item]);
            const subtotal = item.itemTotal, shipping = 5, tax = Number((subtotal * 0.1).toFixed(2));
            setCartSummary({ subtotal, shipping, tax, total: Number((subtotal + shipping + tax).toFixed(2)), itemCount: buyNowQuantity, vendorCount: 1 });
        } else {
            const cartResponse = await api.get('/cart');
            const items = cartResponse.data.items || [];
            if (items.length === 0) { navigate('/cart'); return; }
            setCartItems(items);
            const summaryResponse = await api.get('/cart/summary');
            const summary = summaryResponse.data;
            setCartSummary({
                subtotal: summary.subtotal || 0, shipping: summary.estimatedShipping || 0,
                tax: summary.estimatedTax || 0,
                total: (summary.subtotal || 0) + (summary.estimatedShipping || 0) + (summary.estimatedTax || 0),
                itemCount: summary.itemCount || 0, vendorCount: summary.vendorCount || 0
            });
        }

        // Fetch user addresses
        const addressResponse = await api.get('/addresses');
        const userAddresses = addressResponse.data || [];
        setAddresses(userAddresses);

        // Auto-select default address
        const defaultAddr = userAddresses.find(a => a.isDefault);
        if (defaultAddr) {
            setSelectedAddressId(defaultAddr.addressId);
        }
    } catch (err) {
        console.error('Failed to fetch checkout data', err);
        setError('Failed to load checkout information. Please try again.');
    } finally {
        setLoading(false);
    }
}, [navigate, buyNowProductId, buyNowQuantity]);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            navigate('/login');
            return;
        }
        fetchCheckoutData();
    }, [navigate, fetchCheckoutData]);

    const handleAddAddress = async (e) => {
        e.preventDefault();
        setSavingAddress(true);
        setError('');

        try {
            const response = await api.post('/addresses', newAddress);
            const newAddressId = response.data.addressId;
            const addressResponse = await api.get('/addresses');
            setAddresses(addressResponse.data || []);
            setSelectedAddressId(newAddressId);
            setShowAddressForm(false);
            setNewAddress({
                addressLine1: '',
                addressLine2: '',
                city: '',
                state: '',
                zipCode: '',
                country: 'Pakistan',
                isDefault: false
            });
        } catch (err) {
            console.error('Failed to add address', err);
            setError(err.response?.data?.message || 'Failed to save the address. Please try again.');
        } finally {
            setSavingAddress(false);
        }
    };

    const handleAddressChange = (addressId) => {
        setSelectedAddressId(addressId);
    };

    const handlePlaceOrder = async () => {
        if (!selectedAddressId) {
            setError('Please select a shipping address before placing your order.');
            return;
        }

        if (!window.confirm('Confirm your order? You will not be able to change it after placing.')) {
            return;
        }

        setPlacingOrder(true);
        setError('');

        try {
            // The API calculates all prices, discounts, shipping and tax from database values.
            const orderData = {
                addressId: Number(selectedAddressId),
                paymentMethod: 'CashOnDelivery',
                notes: ''
            };

            const response = buyNowProductId
                ? await api.post('/orders/buy-now', {
                    addressId: Number(selectedAddressId),
                    productId: buyNowProductId,
                    quantity: buyNowQuantity,
                    paymentMethod: orderData.paymentMethod,
                    notes: orderData.notes
                })
                : await api.post('/orders', orderData);
            const orderId = response.data.orderId;

            if (!buyNowProductId) await api.delete('/cart/clear');

            alert('Order placed successfully!');
            navigate(`/order-confirmation/${orderId}`);
        } catch (err) {
            console.error('Failed to place order', err);
            setError(err.response?.data?.message || 'Failed to place order. Please review your details and try again.');
        } finally {
            setPlacingOrder(false);
        }
    };

    // Group items by vendor
    const groupedItems = cartItems.reduce((groups, item) => {
        const vendorKey = item.vendorId || item.vendorName;
        if (!groups[vendorKey]) {
            groups[vendorKey] = {
                vendorName: item.vendorName,
                items: []
            };
        }
        groups[vendorKey].items.push(item);
        return groups;
    }, {});

    if (loading) {
        return (
            <div className={styles['checkout-container']}>
                <CustomerHeader />
                <div className={styles['loading-state']}>
                    <div className={styles['spinner']}></div>
                    <p>Loading checkout...</p>
                </div>
            </div>
        );
    }
    return (
        <div className={styles['checkout-container']}>
            <CustomerHeader />
            {/* Checkout progress */}
            <div className={styles['checkout-header']}>
                <div className={styles['header-steps']}>
                    <span className={`${styles['step']} ${styles['completed']}`}>{buyNowProductId ? 'Product' : 'Cart'}</span>
                    <span className={styles['step-separator']}>→</span>
                    <span className={`${styles['step']} ${styles['active']}`}>Checkout</span>
                    <span className={styles['step-separator']}>→</span>
                    <span className={styles['step']}>Confirmation</span>
                </div>
            </div>

            <div className={styles['checkout-main']}>
                {error && (
                    <div className={styles['checkout-error']} role="alert" aria-live="assertive">
                        <p>{error}</p>
                    </div>
                )}

                <div className={styles['checkout-content']}>
                    {/* Left Column - Shipping & Payment */}
                    <div className={styles['checkout-left']}>
                        {/* Shipping Address Section */}
                        <div className={styles['section']}>
    <h2>1. Shipping Address</h2>

    {/* Show saved addresses if any */}
    {addresses.length > 0 && !showAddressForm && (
        <div className={styles['address-list']}>
            {addresses.map(address => (
                <div
                    key={address.addressId}
                    className={styles['address-card'] + (selectedAddressId === address.addressId ? ' ' + styles['selected'] : '')}
                    onClick={() => handleAddressChange(address.addressId)}
                >
                    <input
                        type="radio"
                        checked={selectedAddressId === address.addressId}
                        onChange={() => handleAddressChange(address.addressId)}
                    />
                    <div className={styles['address-details']}>
                        <p className={styles['address-line']}>
                            {address.addressLine1}
                            {address.addressLine2 && `, ${address.addressLine2}`}
                        </p>
                        <p className={styles['address-line']}>
                            {address.city}, {address.state} {address.zipCode}
                        </p>
                        <p className={styles['address-line']}>{address.country}</p>
                        {address.isDefault && (
                            <span className={styles['default-badge']}>Default</span>
                        )}
                    </div>
                </div>
            ))}
            <button
                className={styles['add-address-btn']}
                onClick={() => setShowAddressForm(true)}
            >
                + Add New Address
            </button>
        </div>
    )}

    {/* If no saved addresses and form is not shown, prompt to add */}
    {addresses.length === 0 && !showAddressForm && (
        <div className={styles['empty-address-state']} style={{ textAlign: 'center', padding: '20px' }}>
            <p>You haven't saved any addresses yet.</p>
            <button
                className={styles['add-address-btn']}
                onClick={() => setShowAddressForm(true)}
            >
                + Add Shipping Address
            </button>
        </div>
    )}

    {/* Address form (shared for add and edit) */}
    {showAddressForm && (
        <form onSubmit={handleAddAddress} className={styles['address-form']}>
            <h3>{addresses.length === 0 ? 'Add Your Address' : 'New Address'}</h3>
            <div className={styles['form-group']}>
                <label>Address Line 1 *</label>
                <input
                    type="text"
                    value={newAddress.addressLine1}
                    onChange={(e) => setNewAddress({ ...newAddress, addressLine1: e.target.value })}
                    required
                />
            </div>
            <div className={styles['form-group']}>
                <label>Address Line 2 (Optional)</label>
                <input
                    type="text"
                    value={newAddress.addressLine2}
                    onChange={(e) => setNewAddress({ ...newAddress, addressLine2: e.target.value })}
                />
            </div>
            <div className={styles['form-row']}>
                <div className={styles['form-group']}>
                    <label>City *</label>
                    <input
                        type="text"
                        value={newAddress.city}
                        onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
                        required
                    />
                </div>
                <div className={styles['form-group']}>
                    <label>State *</label>
                    <input
                        type="text"
                        value={newAddress.state}
                        onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })}
                        required
                    />
                </div>
            </div>
            <div className={styles['form-row']}>
                <div className={styles['form-group']}>
                    <label>ZIP Code *</label>
                    <input
                        type="text"
                        value={newAddress.zipCode}
                        onChange={(e) => setNewAddress({ ...newAddress, zipCode: e.target.value })}
                        required
                    />
                </div>
                <div className={styles['form-group']}>
                    <label>Country</label>
                    <input
                        type="text"
                        value={newAddress.country}
                        onChange={(e) => setNewAddress({ ...newAddress, country: e.target.value })}
                    />
                </div>
            </div>
            <div className={`${styles['form-group']} ${styles['checkbox']}`}>
                <label>
                    <input
                        type="checkbox"
                        checked={newAddress.isDefault}
                        onChange={(e) => setNewAddress({ ...newAddress, isDefault: e.target.checked })}
                    />
                    Set as default address
                </label>
            </div>
            <div className={styles['form-actions']}>
                <button type="button" onClick={() => setShowAddressForm(false)} className={styles['cancel-btn']}>
                    Cancel
                </button>
                <button type="submit" className={styles['save-btn']} disabled={savingAddress}>
                    {savingAddress ? 'Saving...' : 'Save Address'}
                </button>
            </div>
        </form>
    )}
</div>

                        {/* Payment Method Section */}
                        <div className={styles['section']}>
                            <h2>2. Payment Method</h2>
                            <div className={styles['payment-option'] + ' ' + styles['selected']}>
                                <span className={styles['payment-icon']}>💵</span>
                                <div className={styles['payment-info']}>
                                    <strong>Cash on Delivery</strong>
                                    <p>Pay when you receive your order</p>
                                </div>
                            </div>
                            <p className={styles['payment-note']}>
                                Online card payments are not available yet. No card details are collected during API checkout.
                            </p>
                        </div>
                    </div>

                    {/* Right Column - Order Summary */}
                    <div className={styles['checkout-right']}>
                        <div className={styles['order-summary-card']}>
                            <h3>Order Summary</h3>

                            <div className={styles['order-items-preview']}>
                                {Object.values(groupedItems).map((group, idx) => (
                                    <div key={idx} className={styles['vendor-summary']}>
                                        <div className={styles['vendor-name']}>{group.vendorName}</div>
                                        {group.items.map(item => (
                                            <div key={item.cartId} className={styles['order-item']}>
                                                <span className={styles['item-name']}>
                                                    {item.quantity} × {item.productName}
                                                </span>
                                                <span className={styles['item-price']}>
                                                    ${item.itemTotal.toFixed(2)}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                ))}
                            </div>

                            <div className={styles['summary-divider']}></div>

                            <div className={styles['summary-row']}>
                                <span>Subtotal ({cartSummary.itemCount} items)</span>
                                <span>${cartSummary.subtotal.toFixed(2)}</span>
                            </div>
                            <div className={styles['summary-row']}>
                                <span>Shipping ({cartSummary.vendorCount} vendors)</span>
                                <span>${cartSummary.shipping.toFixed(2)}</span>
                            </div>
                            <div className={styles['summary-row']}>
                                <span>Tax (10%)</span>
                                <span>${cartSummary.tax.toFixed(2)}</span>
                            </div>
                            <div className={styles['summary-divider']}></div>
                            <div className={`${styles['summary-row']} ${styles['total']}`}>
                                <span>Total</span>
                                <span>${cartSummary.total.toFixed(2)}</span>
                            </div>

                            <div className={styles['shipping-info']}>
                                <p>📦 Estimated Delivery</p>
                                <small>5-7 business days after order confirmation</small>
                            </div>

                            <button
                                className={styles['place-order-btn']}
                                onClick={handlePlaceOrder}
                                disabled={placingOrder || !selectedAddressId}
                            >
                                {placingOrder ? 'Placing Order...' : `Place Order • $${cartSummary.total.toFixed(2)}`}
                            </button>

                            <p className={styles['order-note']}>
                                By placing your order, you agree to our Terms and Conditions.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        <CustomerFooter compact />
</div>
    );
}

export default ApiCheckout;