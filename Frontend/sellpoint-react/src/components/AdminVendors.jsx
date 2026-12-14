// src/components/AdminVendors.jsx
import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import DashboardShell from './DashboardShell';
import styles from './AdminVendors.module.css';

function AdminVendors() {
    const navigate = useNavigate();
    const [vendors, setVendors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');
    const [selectedVendor, setSelectedVendor] = useState(null);
    const [showDetailModal, setShowDetailModal] = useState(false);
    const [showApproveModal, setShowApproveModal] = useState(false);
    const [vendorToApprove, setVendorToApprove] = useState(null);
    const [rejectionReason, setRejectionReason] = useState('');
    const [actionLoading, setActionLoading] = useState(false);



    const fetchVendors = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            const response = await api.get('/admin/vendors');
            console.log('Vendors response:', response.data); // Debug log
            setVendors(response.data);
            if (response.data.length === 0) {
                setError(''); // Clear error, just show empty state
            }
        } catch (err) {
            console.error('Failed to fetch vendors', err);
            // Show more detailed error message
            if (err.response) {
                setError(`Error ${err.response.status}: ${err.response.data?.message || err.response.statusText || 'Failed to load vendors'}`);
            } else if (err.request) {
                setError('Cannot connect to server. Make sure backend is running.');
            } else {
                setError('Failed to load vendors: ' + err.message);
            }
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        const token = localStorage.getItem('token');
        const userType = localStorage.getItem('userType');

        if (!token) {
            navigate('/login');
            return;
        }
        if (userType !== 'Admin') {
            navigate('/dashboard');
            return;
        }

        fetchVendors();
    }, [fetchVendors, navigate]);

    const handleViewVendor = (vendor) => {
        setSelectedVendor(vendor);
        setShowDetailModal(true);
    };

    const handleApproveVendor = (vendor) => {
        setVendorToApprove(vendor);
        setRejectionReason('');
        setShowApproveModal(true);
    };

    const handleRejectVendor = (vendor) => {
        setVendorToApprove(vendor);
        setRejectionReason('');
        setShowApproveModal(true);
    };

    const submitApproval = async (action) => {
        setActionLoading(true);
        try {
            if (action === 'approve') {
                await api.post('/admin/vendors/approve', {
                    userId: vendorToApprove.userId,
                    status: 'Approved'
                });
                alert('Vendor approved successfully!');
            } else {
                if (!rejectionReason.trim()) {
                    alert('Please provide a rejection reason');
                    setActionLoading(false);
                    return;
                }
                await api.post('/admin/vendors/reject', {
                    userId: vendorToApprove.userId,
                    status: 'Rejected',
                    rejectionReason: rejectionReason
                });
                alert('Vendor rejected successfully!');
            }
            setShowApproveModal(false);
            setVendorToApprove(null);
            fetchVendors(); // Refresh list
        } catch (err) {
            console.error('Failed to process vendor', err);
            alert(err.response?.data?.message || 'Failed to process vendor');
        } finally {
            setActionLoading(false);
        }
    };

    const handleSuspendVendor = async (userId, currentStatus) => {
        const newStatus = currentStatus === 'Active' ? 'Suspended' : 'Active';
        if (!window.confirm(`Are you sure you want to ${newStatus === 'Suspended' ? 'suspend' : 'activate'} this vendor?`)) {
            return;
        }

        try {
            await api.put(`/admin/vendors/${userId}/toggle-status`);
            alert(`Vendor ${newStatus === 'Suspended' ? 'suspended' : 'activated'} successfully`);
            fetchVendors();
        } catch (err) {
            console.error('Failed to toggle vendor status', err);
            alert('Failed to update vendor status');
        }
    };

    const getFilteredVendors = () => {
        if (filterStatus === 'all') {
            return vendors;
        }
        return vendors.filter(vendor => vendor.approvalStatus?.toLowerCase() === filterStatus);
    };

    const getStatusBadgeClass = (status) => {
        switch (status?.toLowerCase()) {
            case 'approved':
                return 'badge-approved';
            case 'pending':
                return 'badge-pending';
            case 'rejected':
                return 'badge-rejected';
            case 'suspended':
                return 'badge-suspended';
            default:
                return 'badge-default';
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleDateString();
    };

    if (loading) {
        return (
            <div className={styles['admin-vendors-container']}>
            <DashboardShell
                role="admin"
                active="vendors"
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
                <div className={styles['admin-vendors-header']}>
                    <h1 onClick={() => navigate('/admin-dashboard')}>SellPoint Admin</h1>
                    <div className={styles['header-links']}>
                        <span onClick={() => navigate('/admin-dashboard')}>Dashboard</span>
                        <span onClick={() => navigate('/admin/categories')}>Categories</span>
                        <span onClick={() => {
                            localStorage.clear();
                            navigate('/login');
                        }}>Logout</span>
                    </div>
                </div>
                <div className={styles['loading-state']}>
                    <div className={styles['spinner']}></div>
                    <p>Loading vendors...</p>
                </div>
            </div>
        );
    }

    const filteredVendors = getFilteredVendors();

    return (
        <div className={styles['admin-vendors-container']}>
            <DashboardShell
                role="admin"
                active="vendors"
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
            {/* Header */}
            <div className={styles['admin-vendors-header']}>
                <h1 onClick={() => navigate('/admin-dashboard')}>SellPoint Admin</h1>
                <div className={styles['header-links']}>
                    <span onClick={() => navigate('/admin-dashboard')}>Dashboard</span>
                    <span onClick={() => navigate('/admin/categories')}>Categories</span>
                    <span onClick={() => {
                        localStorage.clear();
                        navigate('/login');
                    }}>Logout</span>
                </div>
            </div>

            <div className={styles['admin-vendors-main']}>
                <div className={styles['page-header']}>
                    <h2>Vendor Management</h2>
                    <div className={styles['stats-summary']}>
                        <span className={styles['stat']}>Total: {vendors.length}</span>
                        <span className={styles['stat'] + ' ' + styles['pending']}>Pending: {vendors.filter(v => v.approvalStatus === 'Pending').length}</span>
                        <span className={styles['stat'] + ' ' + styles['approved']}>Approved: {vendors.filter(v => v.approvalStatus === 'Approved').length}</span>
                    </div>
                </div>

                {/* Filter Tabs */}
                <div className={styles['filter-tabs']}>
                    <button
                        className={styles['filter-tab'] + ' ' + (filterStatus === 'all' ? styles['active'] : '')}
                        onClick={() => setFilterStatus('all')}
                    >
                        All Vendors
                    </button>
                    <button
                        className={styles['filter-tab'] + ' ' + (filterStatus === 'pending' ? styles['active'] : '')}
                        onClick={() => setFilterStatus('pending')}
                    >
                        Pending Approval
                    </button>
                    <button
                        className={styles['filter-tab'] + ' ' + (filterStatus === 'approved' ? styles['active'] : '')}
                        onClick={() => setFilterStatus('approved')}
                    >
                        Approved
                    </button>
                    <button
                        className={styles['filter-tab'] + ' ' + (filterStatus === 'rejected' ? styles['active'] : '')}
                        onClick={() => setFilterStatus('rejected')}
                    >
                        Rejected
                    </button>
                    <button
                        className={styles['filter-tab'] + ' ' + (filterStatus === 'suspended' ? styles['active'] : '')}
                        onClick={() => setFilterStatus('suspended')}
                    >
                        Suspended
                    </button>
                </div>

                {error && (
                    <div className={styles['error-message']}>
                        <p>{error}</p>
                        <button onClick={fetchVendors} className={styles['retry-btn']}>Retry</button>
                    </div>
                )}

                {filteredVendors.length === 0 && !error ? (
                    <div className={styles['empty-vendors']}>
                        <div className={styles['empty-icon']}>👥</div>
                        <h3>No Vendors Found</h3>
                        <p>{filterStatus === 'pending' ? 'No vendors waiting for approval.' : 'No vendors registered yet.'}</p>
                    </div>
                ) : (
                    <div className={styles['vendors-table-container']}>
                        <table className={styles['vendors-table']}>
                            <thead>
                                <tr>
                                    <th>Business Name</th>
                                    <th>Owner</th>
                                    <th>Email</th>
                                    <th>Registered</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredVendors.map(vendor => (
                                    <tr key={vendor.userId}>
                                        <td className={styles['business-name-cell']}>
                                            <div className={styles['business-name']}>{vendor.businessName}</div>
                                            {vendor.taxId && <div className={styles['tax-id']}>Tax ID: {vendor.taxId}</div>}
                                        </td>
                                        <td>{vendor.ownerName}</td>
                                        <td>{vendor.email}</td>
                                        <td>{formatDate(vendor.registeredDate)}</td>
                                        <td>
                                            <span className={`${styles['status-badge']} ${styles[getStatusBadgeClass(vendor.approvalStatus)]}`}>
                                                {vendor.approvalStatus}
                                            </span>
                                            {vendor.isActive === false && vendor.approvalStatus === 'Approved' && (
                                                <span className={styles['suspended-badge']}>Suspended</span>
                                            )}
                                        </td>
                                        <td className={styles['actions-cell']}>
                                            <button
                                                className={styles['view-btn']}
                                                onClick={() => handleViewVendor(vendor)}
                                            >
                                                View
                                            </button>
                                            {vendor.approvalStatus === 'Pending' && (
                                                <>
                                                    <button
                                                        className={styles['approve-btn']}
                                                        onClick={() => handleApproveVendor(vendor)}
                                                    >
                                                        Approve
                                                    </button>
                                                    <button
                                                        className={styles['reject-btn']}
                                                        onClick={() => handleRejectVendor(vendor)}
                                                    >
                                                        Reject
                                                    </button>
                                                </>
                                            )}
                                            {vendor.approvalStatus === 'Approved' && (
                                                <button
                                                    className={`${styles['suspend-btn']} ${vendor.isActive === false ? styles['activate'] : ''}`}
                                                    onClick={() => handleSuspendVendor(vendor.userId, vendor.isActive ? 'Active' : 'Suspended')}
                                                >
                                                    {vendor.isActive === false ? 'Activate' : 'Suspend'}
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Vendor Detail Modal */}
            {showDetailModal && selectedVendor && (
                <div className={styles['modal-overlay']} onClick={() => setShowDetailModal(false)}>
                    <div className={styles['modal-content'] + ' ' + styles['vendor-detail-modal']} onClick={(e) => e.stopPropagation()}>
                        <div className={styles['modal-header']}>
                            <h3>{selectedVendor.businessName}</h3>
                            <button className={styles['close-btn']} onClick={() => setShowDetailModal(false)}>×</button>
                        </div>

                        <div className={styles['modal-body']}>
                            {/* Business Information */}
                            <div className={styles['detail-section']}>
                                <h4>Business Information</h4>
                                <div className={styles['detail-row']}>
                                    <span>Business Name:</span>
                                    <strong>{selectedVendor.businessName}</strong>
                                </div>
                                <div className={styles['detail-row']}>
                                    <span>Tax ID:</span>
                                    <strong>{selectedVendor.taxId || 'N/A'}</strong>
                                </div>
                                <div className={styles['detail-row']}>
                                    <span>Business Phone:</span>
                                    <strong>{selectedVendor.businessPhone || 'N/A'}</strong>
                                </div>
                                <div className={styles['detail-row']}>
                                    <span>Business Email:</span>
                                    <strong>{selectedVendor.businessEmail || 'N/A'}</strong>
                                </div>
                                <div className={styles['detail-row']}>
                                    <span>Website:</span>
                                    <strong>{selectedVendor.website || 'N/A'}</strong>
                                </div>
                                {selectedVendor.businessDescription && (
                                    <div className={styles['detail-row']}>
                                        <span>Description:</span>
                                        <strong>{selectedVendor.businessDescription}</strong>
                                    </div>
                                )}
                            </div>

                            {/* Owner Information */}
                            <div className={styles['detail-section']}>
                                <h4>Owner Information</h4>
                                <div className={styles['detail-row']}>
                                    <span>Name:</span>
                                    <strong>{selectedVendor.ownerName}</strong>
                                </div>
                                <div className={styles['detail-row']}>
                                    <span>Email:</span>
                                    <strong>{selectedVendor.email}</strong>
                                </div>
                                <div className={styles['detail-row']}>
                                    <span>Phone:</span>
                                    <strong>{selectedVendor.phoneNumber || 'N/A'}</strong>
                                </div>
                                <div className={styles['detail-row']}>
                                    <span>Registered:</span>
                                    <strong>{formatDate(selectedVendor.registeredDate)}</strong>
                                </div>
                            </div>

                            {/* Documents */}
                            {selectedVendor.documents && selectedVendor.documents.length > 0 && (
                                <div className={styles['detail-section']}>
                                    <h4>Uploaded Documents</h4>
                                    <div className={styles['documents-list']}>
                                        {selectedVendor.documents.map((doc, idx) => (
                                            <div key={idx} className={styles['document-item']}>
                                                <span className={styles['doc-name']}>📄 {doc.fileName}</span>
                                                <a href={doc.filePath} target="_blank" rel="noopener noreferrer" className={styles['doc-link']} >
                                                    View
                                                </a>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Status Information */}
                            <div className={styles['detail-section']}>
                                <h4>Status Information</h4>
                                <div className={styles['detail-row']}>
                                    <span>Approval Status:</span>
                                    <span className={`${styles['status-badge']} ${styles[getStatusBadgeClass(selectedVendor.approvalStatus)]}`}>
                                        {selectedVendor.approvalStatus}
                                    </span>
                                </div>
                                {selectedVendor.approvedDate && (
                                    <div className={styles['detail-row']}>
                                        <span>Approved/Rejected Date:</span>
                                        <strong>{formatDate(selectedVendor.approvedDate)}</strong>
                                    </div>
                                )}
                                {selectedVendor.rejectionReason && (
                                    <div className={styles['detail-row']}>
                                        <span>Rejection Reason:</span>
                                        <strong className={styles['rejection-text']}>{selectedVendor.rejectionReason}</strong>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className={styles['modal-actions']}>
                            <button className={styles['close-modal-btn']} onClick={() => setShowDetailModal(false)}>
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Approve/Reject Modal */}
            {showApproveModal && vendorToApprove && (
                <div className={styles['modal-overlay']} onClick={() => setShowApproveModal(false)}>
                    <div className={styles['modal-content']} onClick={(e) => e.stopPropagation()}>
                        <div className={styles['modal-header']}>
                            <h3>{vendorToApprove.businessName}</h3>
                            <button className={styles['close-btn']} onClick={() => setShowApproveModal(false)}>×</button>
                        </div>

                        <div className={styles['modal-body']}>
                            <p className={styles['confirm-message']}>
                                Are you sure you want to <strong>{vendorToApprove.approvalStatus === 'Pending' ? 'approve' : 'reject'}</strong> this vendor?
                            </p>

                            {vendorToApprove.approvalStatus !== 'Pending' && (
                                <div className={styles['form-group']}>
                                    <label>Rejection Reason:</label>
                                    <textarea
                                        value={rejectionReason}
                                        onChange={(e) => setRejectionReason(e.target.value)}
                                        rows="3"
                                        placeholder="Please provide a reason for rejection..."
                                    />
                                </div>
                            )}
                        </div>

                        <div className={styles['modal-actions']}>
                            <button className={styles['cancel-modal-btn']} onClick={() => setShowApproveModal(false)}>
                                Cancel
                            </button>
                            {vendorToApprove.approvalStatus === 'Pending' ? (
                                <button
                                    className={styles['approve-modal-btn']}
                                    onClick={() => submitApproval('approve')}
                                    disabled={actionLoading}
                                >
                                    {actionLoading ? 'Processing...' : 'Approve Vendor'}
                                </button>
                            ) : (
                                <button
                                    className={styles['reject-modal-btn']}
                                    onClick={() => submitApproval('reject')}
                                    disabled={actionLoading}
                                >
                                    {actionLoading ? 'Processing...' : 'Reject Vendor'}
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default AdminVendors;