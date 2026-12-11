// src/components/OrderDetail.jsx
import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import styles from './OrderDetail.module.css';
import CustomerHeader from './CustomerHeader';
import CustomerFooter from './CustomerFooter';
import CustomerAccountLayout from './CustomerAccountLayout';

function OrderDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [order, setOrder] = useState(null);
    const [orderItems, setOrderItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [cancelling, setCancelling] = useState(false);
    const [disputeReason, setDisputeReason] = useState('');
    const [showDisputeForm, setShowDisputeForm] = useState(false);
    const [reviewingItemId, setReviewingItemId] = useState(null);
    const [reviewRating, setReviewRating] = useState(5);
    const [reviewComment, setReviewComment] = useState('');
    const [reviewFeedback, setReviewFeedback] = useState('');
    const [reviewFeedbackItemId, setReviewFeedbackItemId] = useState(null);
    const [submittingReview, setSubmittingReview] = useState(false);
    const [submittedReviewItemIds, setSubmittedReviewItemIds] = useState([]);



    const fetchOrderDetails = useCallback(async () => {
        setLoading(true);
        setError('');

        try {
            // Fetch order details
            const orderResponse = await api.get(`/orders/${id}`);
            setOrder(orderResponse.data);

            // Fetch order items
            const itemsResponse = await api.get(`/orders/${id}/items`);
            setOrderItems(itemsResponse.data);
        } catch (err) {
            console.error('Failed to fetch order details', err);
            setError('Failed to load order details. Please try again.');
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            navigate('/login');
            return;
        }
        fetchOrderDetails();
    }, [id, navigate, fetchOrderDetails]);

    const handleCancelOrder = async () => {
        if (!window.confirm('Are you sure you want to cancel this order? This action cannot be undone.')) {
            return;
        }

        setCancelling(true);
        try {
            await api.put(`/orders/${id}/cancel`);
            alert('Order cancelled successfully');
            fetchOrderDetails(); // Refresh order details
        } catch (err) {
            console.error('Failed to cancel order', err);
            alert('Failed to cancel order. Please try again.');
        } finally {
            setCancelling(false);
        }
    };

    const handleReorder = async () => {
        try {
            const response = await api.post(`/orders/${id}/reorder`);
            if (response.data.success) {
                alert('Items added to cart!');
                navigate('/cart');
            }
        } catch (err) {
            console.error('Failed to reorder', err);
            alert('Failed to add items to cart. Please try again.');
        }
    };

    const handleTrackOrder = () => {
        navigate(`/order-tracking/${id}`);
    };

    const handleWriteReview = (productId, orderItemId) => {
        setReviewingItemId(current => current === orderItemId ? null : orderItemId);
        setReviewFeedback('');
        setReviewFeedbackItemId(orderItemId);
    };

    const handleSubmitReview = async (productId, orderItemId) => {
        if (!Number.isInteger(Number(reviewRating)) || Number(reviewRating) < 1 || Number(reviewRating) > 5) {
            setReviewFeedback('Choose a rating from 1 to 5 stars.');
            return;
        }
        setSubmittingReview(true);
        setReviewFeedback('');
        setReviewFeedbackItemId(orderItemId);
        try {
            const response = await api.post('/reviews', { productId, orderItemId, rating: Number(reviewRating), comment: reviewComment.trim() });
            setSubmittedReviewItemIds(current => [...current, orderItemId]);
            setReviewingItemId(null);
            setReviewComment('');
            setReviewRating(5);
            setReviewFeedback(response.data?.message || 'Your review has been submitted for moderation.');
        } catch (err) {
            setReviewFeedback(err.response?.data?.message || 'Unable to submit your review. Please try again.');
        } finally {
            setSubmittingReview(false);
        }
    };

    const getStatusBadgeClass = (status) => {
        switch (status?.toLowerCase()) {
            case 'delivered':
                return 'badge-delivered';
            case 'shipped':
                return 'badge-shipped';
            case 'confirmed':
                return 'badge-confirmed';
            case 'pending':
                return 'badge-pending';
            case 'cancelled':
                return 'badge-cancelled';
            default:
                return 'badge-default';
        }
    };

    const getPaymentBadgeClass = (status) => {
        switch (status?.toLowerCase()) {
            case 'paid':
                return 'payment-paid';
            case 'pending':
                return 'payment-pending';
            case 'failed':
                return 'payment-failed';
            case 'refunded':
                return 'payment-refunded';
            default:
                return 'payment-default';
        }
    };

    const handleRaiseDispute = async () => {
        if (!disputeReason.trim()) {
            alert('Please enter a reason');
            return;
        }
        try {
            await api.post(`/orders/${order.orderId}/dispute`, { reason: disputeReason });
            alert('Dispute raised successfully. Admin will review.');
            setShowDisputeForm(false);
        } catch (err) {
            alert('Failed to raise dispute');
        }
    };

    const getItemStatusBadge = (status) => {
        switch (status?.toLowerCase()) {
            case 'delivered':
                return 'item-delivered';
            case 'shipped':
                return 'item-shipped';
            case 'pending':
                return 'item-pending';
            case 'returned':
                return 'item-returned';
            default:
                return 'item-default';
        }
    };

    if (loading) {
        return (
            <div className={styles['order-detail-container']}>
            <CustomerHeader />
                <div className={styles['order-detail-header']}>
                    <h1 onClick={() => navigate('/products')}>SellPoint</h1>
                    <div className={styles['header-links']}>
                        <span onClick={() => navigate('/order-history')}>← Back to Orders</span>
                        <span onClick={() => navigate('/products')}>Continue Shopping</span>
                    </div>
                </div>
                <div className={styles['loading-state']}>
                    <div className={styles['spinner']}></div>
                    <p>Loading order details...</p>
                </div>
                <CustomerFooter />
            </div>
        );
    }

    if (error || !order) {
        return (
            <div className={styles['order-detail-container']}>
            <CustomerHeader />
                <div className={styles['order-detail-header']}>
                    <h1 onClick={() => navigate('/products')}>SellPoint</h1>
                    <div className={styles['header-links']}>
                        <span onClick={() => navigate('/order-history')}>← Back to Orders</span>
                    </div>
                </div>
                <div className={styles['error-state']}>
                    <p role="alert">{error || 'Order not found'}</p>
                    <button onClick={fetchOrderDetails}>Try again</button>
                    <button onClick={() => navigate('/order-history')}>Back to Orders</button>
                </div>
                <CustomerFooter />
            </div>
        );
    }

    return (
        <div className={styles['order-detail-container']}>
            <CustomerHeader />
            {/* Header */}
            <div className={styles['order-detail-header']}>
                <h1 onClick={() => navigate('/products')}>SellPoint</h1>
                <div className={styles['header-links']}>
                    <span onClick={() => navigate('/order-history')}>← Back to Orders</span>
                    <span onClick={() => navigate('/products')}>Continue Shopping</span>
                    <span onClick={() => navigate('/cart')}>Cart 🛒</span>
                </div>
            </div>

            <CustomerAccountLayout>
            <div className={styles['order-detail-main']}>
                {/* Page Title */}
                <div className={styles['order-detail-toolbar']}>
                    <button type="button" onClick={() => navigate('/order-history')}>← Back to orders</button>
                    <button type="button" onClick={() => navigate('/products')}>Continue shopping</button>
                </div>
                <div className={styles['page-title']}>
                    <h2>Order Details</h2>
                    <p>Order #{order.orderId}</p>
                </div>

                {/* Order Status Timeline */}
                <div className={styles['status-timeline']}>
                    <div className={`${styles['timeline-step']} ${order.orderStatus === 'Pending' || order.orderStatus === 'Confirmed' || order.orderStatus === 'Shipped' || order.orderStatus === 'Delivered' ? styles['completed'] : ''}`}>
                        <div className={styles['step-dot']}></div>
                        <div className={styles['step-content']}>
                            <strong>Order Placed</strong>
                            <span>{new Date(order.orderDate).toLocaleDateString()}</span>
                        </div>
                    </div>
                    <div className={`${styles['timeline-step']} ${order.orderStatus === 'Confirmed' || order.orderStatus === 'Shipped' || order.orderStatus === 'Delivered' ? styles['completed'] : ''}`}>
                        <div className={styles['step-dot']}></div>
                        <div className={styles['step-content']}>
                            <strong>Order Confirmed</strong>
                            <span>{order.confirmedDate ? new Date(order.confirmedDate).toLocaleDateString() : 'Pending'}</span>
                        </div>
                    </div>
                    <div className={`${styles['timeline-step']} ${order.orderStatus === 'Shipped' || order.orderStatus === 'Delivered' ? styles['completed'] : ''}`}>
                        <div className={styles['step-dot']}></div>
                        <div className={styles['step-content']}>
                            <strong>Shipped</strong>
                            <span>{order.shippedDate ? new Date(order.shippedDate).toLocaleDateString() : 'Pending'}</span>
                        </div>
                    </div>
                    <div className={`${styles['timeline-step']} ${order.orderStatus === 'Delivered' ? styles['completed'] : ''}`}>
                        <div className={styles['step-dot']}></div>
                        <div className={styles['step-content']}>
                            <strong>Delivered</strong>
                            <span>{order.deliveredDate ? new Date(order.deliveredDate).toLocaleDateString() : 'Pending'}</span>
                        </div>
                    </div>
                </div>

                {/* Order Info Cards */}
                <div className={styles['info-grid']}>
                    <div className={styles['info-card']}>
                        <h3>Order Information</h3>
                        <div className={styles['info-row']}>
                            <span>Order Date:</span>
                            <strong>{new Date(order.orderDate).toLocaleString()}</strong>
                        </div>
                        <div className={styles['info-row']}>
                            <span>Order Status:</span>
                            <span className={`${styles['status-badge']} ${styles[getStatusBadgeClass(order.orderStatus)]}`}>
                                {order.orderStatus}
                            </span>
                        </div>
                        <div className={styles['info-row']}>
                            <span>Payment Status:</span>
                            <span className={`${styles['payment-badge']} ${styles[getPaymentBadgeClass(order.paymentStatus)]}`}>
                                {order.paymentStatus}
                            </span>
                        </div>
                        <div className={styles['info-row']}>
                            <span>Payment Method:</span>
                            <strong>{order.paymentMethod}</strong>
                        </div>
                        {order.trackingNumber && (
                            <div className={styles['info-row']}>
                                <span>Tracking Number:</span>
                                <strong>{order.trackingNumber}</strong>
                            </div>
                        )}
                    </div>

                    <div className={styles['info-card']}>
                        <h3>Shipping Address</h3>
                        <div className={styles['address-details']}>
                            <p>{order.addressLine1}</p>
                            {order.addressLine2 && <p>{order.addressLine2}</p>}
                            <p>{order.city}, {order.state} {order.zipCode}</p>
                            <p>{order.country}</p>
                        </div>
                        {order.estimatedDeliveryDate && (
                            <div className={styles['delivery-estimate']}>
                                <span>📅 Estimated Delivery:</span>
                                <strong>{new Date(order.estimatedDeliveryDate).toLocaleDateString()}</strong>
                            </div>
                        )}
                    </div>
                </div>

                {/* Order Items */}
                <div className={styles['items-section']}>
                    <h3>Order Items</h3>
                    <div className={styles['items-table']}>
                        <div className={styles['items-header']}>
                            <span className={styles['col-product']}>Product</span>
                            <span className={styles['col-price']}>Price</span>
                            <span className={styles['col-quantity']}>Quantity</span>
                            <span className={styles['col-total']}>Total</span>
                            <span className={styles['col-status']}>Status</span>
                            <span className={styles['col-action']}>Action</span>
                        </div>
                        <div className={styles['items-body']}>
                            {orderItems.map(item => (
                                <div key={item.orderItemId} className={styles['order-item-row']}>
                                    <div className={styles['col-product']}>
                                        <div
                                            className={styles['item-image']}
                                            onClick={() => navigate(`/product/${item.productId}`)}
                                        >
                                            {item.imageUrl ? (
                                                <img src={item.imageUrl} alt={item.productName} />
                                            ) : (
                                                <div className={styles['no-image-small']}>No Image</div>
                                            )}
                                        </div>
                                        <div className={styles['item-info']}>
                                            <div
                                                className={styles['item-name']}
                                                onClick={() => navigate(`/product/${item.productId}`)}
                                            >
                                                {item.productName}
                                            </div>
                                            <div className={styles['item-vendor']}>Sold by: {item.vendorName}</div>
                                            {item.sku && <div className={styles['item-sku']}>SKU: {item.sku}</div>}
                                        </div>
                                    </div>
                                    <div className={styles['col-price']}>
                                        ${item.unitPrice.toFixed(2)}
                                    </div>
                                    <div className={styles['col-quantity']}>
                                        {item.quantity}
                                    </div>
                                    <div className={styles['col-total']}>
                                        ${item.totalPrice.toFixed(2)}
                                    </div>
                                    <div className={styles['col-status']}>
                                        <span className={`${styles['item-status']} ${styles[getItemStatusBadge(item.itemStatus)]}`}>
                                            {item.itemStatus}
                                        </span>
                                    </div>
                                    <div className={styles['col-action']}>
                                        {item.itemStatus?.toLowerCase() === 'delivered' && !submittedReviewItemIds.includes(item.orderItemId) && (
                                            <button
                                                className={styles['review-btn']}
                                                onClick={() => handleWriteReview(item.productId, item.orderItemId)}
                                            >
                                                {reviewingItemId === item.orderItemId ? 'Close review' : 'Write Review'}
                                            </button>
                                        )}
                                        {reviewingItemId === item.orderItemId && (
                                            <form className={styles['inline-review-form']} onSubmit={event => { event.preventDefault(); handleSubmitReview(item.productId, item.orderItemId); }}>
                                                <fieldset className={styles['inline-review-stars']}>
                                                    <legend>Rating</legend>
                                                    {[1, 2, 3, 4, 5].map(value => (
                                                        <button key={value} type="button" aria-label={`Rate ${value} out of 5 stars`} aria-pressed={reviewRating === value} onClick={() => setReviewRating(value)}>{value <= reviewRating ? '★' : '☆'}</button>
                                                    ))}
                                                </fieldset>
                                                <label>Comment
                                                    <textarea value={reviewComment} onChange={event => setReviewComment(event.target.value)} maxLength={1000} rows={3} placeholder="Share your experience" />
                                                </label>
                                                <button type="submit" disabled={submittingReview}>{submittingReview ? 'Submitting…' : 'Submit review'}</button>
                                                <button type="button" onClick={() => setReviewingItemId(null)}>Cancel</button>
                                            </form>
                                        )}
                                        {reviewFeedback && reviewFeedbackItemId === item.orderItemId && <p className={styles['review-feedback']} role="status">{reviewFeedback}</p>}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Order Summary */}
                <div className={styles['summary-section']}>
                    <div className={styles['summary-card']}>
                        <h3>Order Summary</h3>
                        <div className={styles['summary-row']}>
                            <span>Subtotal</span>
                            <span>${order.subTotal.toFixed(2)}</span>
                        </div>
                        <div className={styles['summary-row']}>
                            <span>Shipping</span>
                            <span>${order.shippingCost.toFixed(2)}</span>
                        </div>
                        <div className={styles['summary-row']}>
                            <span>Tax (10%)</span>
                            <span>${order.taxAmount.toFixed(2)}</span>
                        </div>
                        {order.discountAmount > 0 && (
                            <div className={`${styles['summary-row']} ${styles['discount']}`}>
                                <span>Discount</span>
                                <span>-${order.discountAmount.toFixed(2)}</span>
                            </div>
                        )}
                        <div className={styles['summary-divider']}></div>
                        <div className={`${styles['summary-row']} ${styles['total']}`}>
                            <span>Total Amount</span>
                            <span>${order.totalAmount.toFixed(2)}</span>
                        </div>
                    </div>
                </div>

                {/* Action Buttons */}
                <div className={styles['action-buttons-section']}>
                    {(order.orderStatus === 'Pending' || order.orderStatus === 'Confirmed') && (
                        <button
                            onClick={handleCancelOrder}
                            className={styles['cancel-order-btn']}
                            disabled={cancelling}
                        >
                            {cancelling ? 'Cancelling...' : 'Cancel Order'}
                        </button>
                    )}
                    {order.orderStatus === 'Shipped' && (
                        <button onClick={handleTrackOrder} className={styles['track-btn']}>
                            Track Order
                        </button>
                    )}
                    {order.orderStatus === 'Delivered' && (
                        <button onClick={handleReorder} className={styles['reorder-btn']}>
                            Reorder
                        </button>
                    )}
                    {(order.orderStatus !== 'Cancelled' && order.orderStatus !== 'Delivered') && (
                        <button className={styles['dispute-btn']} onClick={() => setShowDisputeForm(true)}>
                            Raise Dispute
                        </button>
                    )}

                    {showDisputeForm && (
                        <div className={styles['dispute-form']}>
                            <textarea placeholder="Explain your issue..." value={disputeReason} onChange={e => setDisputeReason(e.target.value)} />
                            <button onClick={handleRaiseDispute}>Submit Dispute</button>
                            <button onClick={() => setShowDisputeForm(false)}>Cancel</button>
                        </div>
                    )}
                </div>

                {/* Help Section */}
                <div className={styles['help-section']}>
                    <h4>Need Help With Your Order?</h4>
                    <p>If you have any questions or issues with your order, please contact our support team.</p>
                    <div className={styles['help-contacts']}>
                        <span>📧 support@sellpoint.com</span>
                        <span>📞 +1 (555) 123-4567</span>
                    </div>
                </div>
            </div>
            </CustomerAccountLayout>
            <CustomerFooter />
        </div>
    );
}

export default OrderDetail;