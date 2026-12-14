import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import DashboardShell from './DashboardShell';
import styles from './AdminOrders.module.css';

function AdminOrders() {
    const navigate = useNavigate();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [showDetailModal, setShowDetailModal] = useState(false);



    const fetchOrders = useCallback(async () => {
        setLoading(true);
        try {
            const response = await api.get('/admin/orders', {
                params: { status: filterStatus !== 'all' ? filterStatus : undefined }
            });
            setOrders(response.data);
        } catch (err) {
            setError('Failed to load orders');
            console.error(err);
        } finally {
            setLoading(false);
        }
    }, [filterStatus]);

    useEffect(() => {
        const token = localStorage.getItem('token');
        const userType = localStorage.getItem('userType');
        if (!token || userType !== 'Admin') {
            navigate('/login');
            return;
        }
        fetchOrders();
    }, [filterStatus, fetchOrders, navigate]);

    const handleViewOrder = async (orderId) => {
        try {
            const response = await api.get(`/admin/orders/${orderId}`);
            setSelectedOrder(response.data);
            setShowDetailModal(true);
        } catch (err) {
            alert('Failed to load order details');
        }
    };

    const getStatusClass = (status) => {
        switch(status?.toLowerCase()) {
            case 'delivered': return 'badge-delivered';
            case 'shipped': return 'badge-shipped';
            case 'confirmed': return 'badge-confirmed';
            case 'pending': return 'badge-pending';
            case 'cancelled': return 'badge-cancelled';
            default: return '';
        }
    };

    if (loading) return (
        <div className={styles['admin-orders-container']}>
            <DashboardShell
                role="admin"
                active="orders"
                displayName={localStorage.getItem('username') || 'Admin'}
                accountEmail={localStorage.getItem('userEmail') || ''}
                navigationItems={[
                    { key: 'dashboard', label: 'Overview', path: '/admin-dashboard', icon: 'layout' },
                    { key: 'vendors', label: 'Vendors', path: '/admin/vendors', icon: 'users' },
                    { key: 'categories', label: 'Categories', path: '/admin/categories', icon: 'grid' },
                    { key: 'orders', label: 'Orders', path: '/admin/orders', icon: 'orders' },
                    { key: 'disputes', label: 'Disputes', path: '/admin/disputes', icon: 'scale' },
                    { key: 'reviews', label: 'Reviews', path: '/admin/reviews', icon: 'star' },
                    { key: 'reports', label: 'Reports', path: '/admin/reports', icon: 'chart' }
                ]}
                onSignOut={() => { localStorage.clear(); navigate('/login', { replace: true }); }}
            />
            <div className={styles['loading']}>Loading orders...</div>
        </div>
    );

    return (
        <div className={styles['admin-orders-container']}>
            <DashboardShell
                role="admin"
                active="orders"
                displayName={localStorage.getItem('username') || 'Admin'}
                accountEmail={localStorage.getItem('userEmail') || ''}
                navigationItems={[
                    { key: 'dashboard', label: 'Overview', path: '/admin-dashboard', icon: 'layout' },
                    { key: 'vendors', label: 'Vendors', path: '/admin/vendors', icon: 'users' },
                    { key: 'categories', label: 'Categories', path: '/admin/categories', icon: 'grid' },
                    { key: 'orders', label: 'Orders', path: '/admin/orders', icon: 'orders' },
                    { key: 'disputes', label: 'Disputes', path: '/admin/disputes', icon: 'scale' },
                    { key: 'reviews', label: 'Reviews', path: '/admin/reviews', icon: 'star' },
                    { key: 'reports', label: 'Reports', path: '/admin/reports', icon: 'chart' }
                ]}
                onSignOut={() => {
                    localStorage.clear();
                    navigate('/login', { replace: true });
                }}
            />
            <div className={styles['admin-orders-header']}>
                <h1 onClick={() => navigate('/admin-dashboard')}>SellPoint Admin</h1>
                <div className={styles['header-links']}>
                    <span onClick={() => navigate('/admin-dashboard')}>Dashboard</span>
                    <span onClick={() => navigate('/admin/vendors')}>Vendors</span>
                    <span onClick={() => navigate('/admin/categories')}>Categories</span>
                    <span onClick={() => navigate('/admin/disputes')}>Disputes</span>
                    <span onClick={() => { localStorage.clear(); navigate('/login'); }}>Logout</span>
                </div>
            </div>

            <div className={styles['admin-orders-main']}>
                <h2>All Orders</h2>
                <div className={styles['filter-tabs']}>
                    <button className={`${styles['filter-tab']} ${filterStatus === 'all' ? styles['active'] : ''}`} onClick={() => setFilterStatus('all')}>All</button>
                    <button className={`${styles['filter-tab']} ${filterStatus === 'pending' ? styles['active'] : ''}`} onClick={() => setFilterStatus('pending')}>Pending</button>
                    <button className={`${styles['filter-tab']} ${filterStatus === 'confirmed' ? styles['active'] : ''}`} onClick={() => setFilterStatus('confirmed')}>Confirmed</button>
                    <button className={`${styles['filter-tab']} ${filterStatus === 'shipped' ? styles['active'] : ''}`} onClick={() => setFilterStatus('shipped')}>Shipped</button>
                    <button className={`${styles['filter-tab']} ${filterStatus === 'delivered' ? styles['active'] : ''}`} onClick={() => setFilterStatus('delivered')}>Delivered</button>
                    <button className={`${styles['filter-tab']} ${filterStatus === 'cancelled' ? styles['active'] : ''}`} onClick={() => setFilterStatus('cancelled')}>Cancelled</button>
                </div>

                {error && <div className={styles['error']}>{error}</div>}

                <div className={styles['orders-table-container']}>
                    <table className={styles['orders-table']}>
                        <thead>
                            <tr><th>Order ID</th><th>Customer</th><th>Date</th><th>Total</th><th>Status</th><th>Payment</th><th>Dispute</th><th>Action</th></tr>
                        </thead>
                        <tbody>
                            {orders.map(order => (
                                <tr key={order.orderId}>
                                    <td>#{order.orderId}</td>
                                    <td>{order.customerName}</td>
                                    <td>{new Date(order.orderDate).toLocaleDateString()}</td>
                                    <td>${order.totalAmount.toFixed(2)}</td>
                                    <td><span className={`${styles['status-badge']} ${styles[getStatusClass(order.orderStatus)]}`}>{order.orderStatus}</span></td>
                                    <td>{order.paymentStatus}</td>
                                    <td>{order.hasDispute ? <span className={styles['dispute-yes']}>⚠️ Yes</span> : 'No'}</td>
                                    <td><button onClick={() => handleViewOrder(order.orderId)}>View</button></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {showDetailModal && selectedOrder && (
                <div className={styles['modal-overlay']} onClick={() => setShowDetailModal(false)}>
                    <div className={styles['modal-content'] + ' ' + styles['order-detail-modal']} onClick={e => e.stopPropagation()}>
                        <div className={styles['modal-header']}><h3>Order #{selectedOrder.orderId}</h3><button className={styles['close-btn']} onClick={() => setShowDetailModal(false)}>×</button></div>
                        <div className={styles['modal-body']}>
                            <h4>Customer</h4><p>{selectedOrder.customerName} ({selectedOrder.customerEmail})</p>
                            <h4>Shipping Address</h4><p>{selectedOrder.addressLine1}, {selectedOrder.city}, {selectedOrder.state} {selectedOrder.zipCode}, {selectedOrder.country}</p>
                            <h4>Items</h4>
                            <table className={styles['items-table']}><thead><tr><th>Product</th><th>Vendor</th><th>Qty</th><th>Price</th><th>Total</th><th>Status</th></tr></thead>
                            <tbody>{selectedOrder.items?.map(item => (
                                <tr key={item.orderItemId}><td>{item.productName}</td><td>{item.vendorName}</td><td>{item.quantity}</td><td>${item.unitPrice.toFixed(2)}</td><td>${item.totalPrice.toFixed(2)}</td><td>{item.itemStatus}</td></tr>
                            ))}</tbody></table>
                            <div className={styles['summary']}><strong>Subtotal:</strong> ${selectedOrder.subTotal.toFixed(2)}<br/><strong>Shipping:</strong> ${selectedOrder.shippingCost.toFixed(2)}<br/><strong>Tax:</strong> ${selectedOrder.taxAmount.toFixed(2)}<br/><strong>Total:</strong> ${selectedOrder.totalAmount.toFixed(2)}</div>
                        </div>
                        <div className={styles['modal-actions']}><button onClick={() => setShowDetailModal(false)}>Close</button></div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default AdminOrders;