// src/components/Checkout.jsx
import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { catalogService } from '../services/catalogService';
import api from '../services/api';
import styles from './Checkout.module.css';
import CustomerHeader from './CustomerHeader';
import CustomerFooter from './CustomerFooter';

function Checkout() {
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

    // Payment Method
    const [paymentMethod, setPaymentMethod] = useState('cashondelivery'); // cashondelivery, creditcard
    const [cardDetails, setCardDetails] = useState({
        cardNumber: '',
        cardName: '',
        expiryMonth: '',
        expiryYear: '',
        cvv: ''
    });



    const fetchCheckoutData = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
        if (buyNowProductId) {
            const product = await catalogService.getProductById(buyNowProductId);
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

        try {
            const response = await api.post('/addresses', newAddress);
            const newAddressId = response.data.addressId;

            // Refresh addresses list
            const addressResponse = await api.get('/addresses');
            setAddresses(addressResponse.data);
            setSelectedAddressId(newAddressId);
            setShowAddressForm(false);

            // Reset form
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
            alert('Failed to add address. Please try again.');
        }
    };

    const handleAddressChange = (addressId) => {
        setSelectedAddressId(addressId);
    };

    const handleCardInputChange = (e) => {
        const { name, value } = e.target;

        // Format card number with spaces
        if (name === 'cardNumber') {
            let cleaned = value.replace(/\s/g, '');
            if (cleaned.length > 16) cleaned = cleaned.slice(0, 16);
            let formatted = cleaned.replace(/(\d{4})/g, '$1 ').trim();
            setCardDetails(prev => ({ ...prev, [name]: formatted }));
            return;
        }

        // Limit CVV to 3-4 digits
        if (name === 'cvv') {
            if (value.length > 4) return;
            setCardDetails(prev => ({ ...prev, [name]: value }));
            return;
        }

        setCardDetails(prev => ({ ...prev, [name]: value }));
    };

    const validateCardDetails = () => {
        if (paymentMethod !== 'creditcard') return true;

        const cardNumberClean = cardDetails.cardNumber.replace(/\s/g, '');
        if (cardNumberClean.length < 16) {
            alert('Please enter a valid 16-digit card number');
            return false;
        }

        if (!cardDetails.cardName.trim()) {
            alert('Please enter the name on card');
            return false;
        }

        const expiryMonth = parseInt(cardDetails.expiryMonth);
        const expiryYear = parseInt(cardDetails.expiryYear);
        const currentYear = new Date().getFullYear() % 100;
        const currentMonth = new Date().getMonth() + 1;

        if (expiryYear < currentYear || (expiryYear === currentYear && expiryMonth < currentMonth)) {
            alert('Card has expired');
            return false;
        }

        if (cardDetails.cvv.length < 3) {
            alert('Please enter a valid CVV');
            return false;
        }

        return true;
    };

    const handlePlaceOrder = async () => {
        if (!selectedAddressId) {
            alert('Please select a shipping address');
            return;
        }

        if (!validateCardDetails()) {
            return;
        }

        if (!window.confirm('Confirm your order? You will not be able to change it after placing.')) {
            return;
        }

        setPlacingOrder(true);
        setError('');

        try {
            const orderData = {
                addressId: selectedAddressId,
                paymentMethod: paymentMethod === 'creditcard' ? 'CreditCard' : 'CashOnDelivery',
                cardDetails: paymentMethod === 'creditcard' ? cardDetails : null,
                subtotal: cartSummary.subtotal,
                shippingCost: cartSummary.shipping,
                taxAmount: cartSummary.tax,
                discountAmount: 0,
                totalAmount: cartSummary.total,
                notes: ''
            };

            const response = buyNowProductId
                ? await api.post('/orders/buy-now', { addressId: selectedAddressId, productId: buyNowProductId, quantity: buyNowQuantity, paymentMethod: orderData.paymentMethod, notes: orderData.notes })
                : await api.post('/orders', orderData);
            const orderId = response.data.orderId;

            // Clear cart after successful order
            if (!buyNowProductId) await api.delete('/cart/clear');

            alert('Order placed successfully!');
            navigate(`/order-confirmation/${orderId}`);
        } catch (err) {
            console.error('Failed to place order', err);
            setError(err.response?.data?.message || 'Failed to place order. Please try again.');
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
                    <div className={styles['checkout-error']}>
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
                <button type="submit" className={styles['save-btn']}>
                    Save Address
                </button>
            </div>
        </form>
    )}
</div>

                        {/* Payment Method Section */}
                        <div className={styles['section']}>
                            <h2>2. Payment Method</h2>

                            <div className={styles['payment-methods']}>
                                <div
                                    className={styles['payment-option'] + ' ' + (paymentMethod === 'cashondelivery' ? styles['selected'] : '')}
                                    onClick={() => setPaymentMethod('cashondelivery')}
                                >
                                    <input
                                        type="radio"
                                        checked={paymentMethod === 'cashondelivery'}
                                        onChange={() => setPaymentMethod('cashondelivery')}
                                    />
                                    <div className={styles['payment-info']}>
                                        <span className={styles['payment-icon']}>💵</span>
                                        <div>
                                            <strong>Cash on Delivery</strong>
                                            <p>Pay when you receive your order</p>
                                        </div>
                                    </div>
                                </div>

                                <div
                                    className={styles['payment-option'] + ' ' + (paymentMethod === 'creditcard' ? styles['selected'] : '')}
                                    onClick={() => setPaymentMethod('creditcard')}
                                >
                                    <input
                                        type="radio"
                                        checked={paymentMethod === 'creditcard'}
                                        onChange={() => setPaymentMethod('creditcard')}
                                    />
                                    <div className={styles['payment-info']}>
                                        <span className={styles['payment-icon']}>💳</span>
                                        <div>
                                            <strong>Credit / Debit Card</strong>
                                            <p>Pay securely with your card</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {paymentMethod === 'creditcard' && (
                                <div className={styles['card-details-form']}>
                                    <h3>Card Details</h3>
                                    <div className={styles['form-group']}>
                                        <label>Card Number</label>
                                        <input
                                            type="text"
                                            name="cardNumber"
                                            value={cardDetails.cardNumber}
                                            onChange={handleCardInputChange}
                                            placeholder="1234 5678 9012 3456"
                                            maxLength="19"
                                            required
                                        />
                                    </div>
                                    <div className={styles['form-group']}>
                                        <label>Name on Card</label>
                                        <input
                                            type="text"
                                            name="cardName"
                                            value={cardDetails.cardName}
                                            onChange={handleCardInputChange}
                                            placeholder="John Doe"
                                            required
                                        />
                                    </div>
                                    <div className={styles['form-row']}>
                                        <div className={styles['form-group']}>
                                            <label>Expiry Month</label>
                                            <select
                                                name="expiryMonth"
                                                value={cardDetails.expiryMonth}
                                                onChange={handleCardInputChange}
                                                required
                                            >
                                                <option value="">Month</option>
                                                {Array.from({ length: 12 }, (_, i) => i + 1).map(m => (
                                                    <option key={m} value={m}>{m.toString().padStart(2, '0')}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className={styles['form-group']}>
                                            <label>Expiry Year</label>
                                            <select
                                                name="expiryYear"
                                                value={cardDetails.expiryYear}
                                                onChange={handleCardInputChange}
                                                required
                                            >
                                                <option value="">Year</option>
                                                {Array.from({ length: 10 }, (_, i) => {
                                                    const year = new Date().getFullYear() + i;
                                                    return <option key={year} value={year % 100}>{year}</option>;
                                                })}
                                            </select>
                                        </div>
                                        <div className={styles['form-group']}>
                                            <label>CVV</label>
                                            <input
                                                type="password"
                                                name="cvv"
                                                value={cardDetails.cvv}
                                                onChange={handleCardInputChange}
                                                placeholder="123"
                                                maxLength="4"
                                                required
                                            />
                                        </div>
                                    </div>
                                    <p className={styles['secure-note']}>🔒 Your payment information is secure and encrypted</p>
                                </div>
                            )}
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

export default Checkout;