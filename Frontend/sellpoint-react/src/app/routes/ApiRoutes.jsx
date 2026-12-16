import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ServerWakeUpBanner from '../../components/ServerWakeUpBanner';
import Register from '../../components/Register';
import Login from '../../components/Login';
import ForgotPassword from '../../components/ForgotPassword';
import ResetPassword from '../../components/ResetPassword';
import Dashboard from '../../components/Dashboard';
import AdminDashboard from '../../components/AdminDashboard';
import VendorDashboard from '../../components/VendorDashboard';
import CustomerDashboard from '../../components/CustomerDashboard';
import ApiProductListing from '../../features/catalog/adapters/api/ApiProductListing';
import ApiMarketplaceHome from '../../features/marketplace/adapters/api/ApiMarketplaceHome';
import ApiProductDetail from '../../features/product-details/adapters/api/ApiProductDetail';
import ApiCart from '../../features/cart-checkout/adapters/api/ApiCart';
import ApiCheckout from '../../features/cart-checkout/adapters/api/ApiCheckout';
import ApiOrderConfirmation from '../../features/orders/adapters/api/ApiOrderConfirmation';
import ApiOrderHistory from '../../features/orders/adapters/api/ApiOrderHistory';
import ApiOrderDetail from '../../features/orders/adapters/api/ApiOrderDetail';
import ApiStoreListing from '../../features/stores/adapters/api/ApiStoreListing';
import ApiStoreDetail from '../../features/stores/adapters/api/ApiStoreDetail';
import ApiVendorProducts from '../../features/vendor/products/adapters/api/ApiVendorProducts';
import ApiVendorOrders from '../../features/vendor/orders/adapters/api/ApiVendorOrders';
import ApiVendorRevenue from '../../features/vendor/revenue/adapters/api/ApiVendorRevenue';
import ApiAdminVendors from '../../features/admin/vendors/adapters/api/ApiAdminVendors';
import ApiAdminCategories from '../../features/admin/categories/adapters/api/ApiAdminCategories';
import ApiAdminReports from '../../features/admin/reports/adapters/api/ApiAdminReports';
import ApiAdminOrders from '../../features/admin/orders/adapters/api/ApiAdminOrders';
import ApiAdminDisputes from '../../features/admin/disputes/adapters/api/ApiAdminDisputes';
import ReviewForm from '../../components/ReviewForm';
import AdminReviews from '../../features/admin/reviews/adapters/api/AdminReviews';
import OrderTracking from '../../components/OrderTracking';
import CustomerInfoPage from '../../components/CustomerInfoPage';
import ApiWishlist from '../../features/wishlist/adapters/api/ApiWishlist';
import { PublicRoute, ProtectedRoute } from '../guards/RouteGuards';

export default function ApiRoutes() {
  return (
    <>
      <ServerWakeUpBanner />
      <Routes>
        <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
        <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
        <Route path="/forgot-password" element={<PublicRoute><ForgotPassword /></PublicRoute>} />
        <Route path="/reset-password" element={<PublicRoute><ResetPassword /></PublicRoute>} />
        <Route path="/admin/reviews" element={<ProtectedRoute allowedRoles={['Admin']}><AdminReviews /></ProtectedRoute>} />
        <Route path="/order-tracking/:id" element={<ProtectedRoute allowedRoles={['Customer']}><OrderTracking /></ProtectedRoute>} />
        <Route path="/" element={<ApiMarketplaceHome />} />
        <Route path="/products" element={<ApiProductListing />} />
        <Route path="/stores" element={<ApiStoreListing />} />
        <Route path="/store/:vendorId" element={<ApiStoreDetail />} />
        <Route path="/about" element={<CustomerInfoPage />} />
        <Route path="/support" element={<CustomerInfoPage />} />
        <Route path="/contact" element={<CustomerInfoPage />} />
        <Route path="/privacy" element={<CustomerInfoPage />} />
        <Route path="/terms" element={<CustomerInfoPage />} />
        <Route path="/product/:id" element={<ApiProductDetail />} />
        <Route path="/wishlist" element={<ProtectedRoute allowedRoles={['Customer']}><ApiWishlist /></ProtectedRoute>} />
        <Route path="/cart" element={<ApiCart />} />
        <Route path="/checkout" element={<ProtectedRoute allowedRoles={['Customer']}><ApiCheckout /></ProtectedRoute>} />
        <Route path="/order-confirmation/:id" element={<ProtectedRoute allowedRoles={['Customer']}><ApiOrderConfirmation /></ProtectedRoute>} />
        <Route path="/order-history" element={<ProtectedRoute allowedRoles={['Customer']}><ApiOrderHistory /></ProtectedRoute>} />
        <Route path="/product/:id/review" element={<ProtectedRoute allowedRoles={['Customer']}><ReviewForm /></ProtectedRoute>} />
        <Route path="/order-detail/:id" element={<ProtectedRoute allowedRoles={['Customer']}><ApiOrderDetail /></ProtectedRoute>} />
        <Route path="/vendor/products" element={<ProtectedRoute allowedRoles={['Vendor']}><ApiVendorProducts /></ProtectedRoute>} />
        <Route path="/vendor/orders" element={<ProtectedRoute allowedRoles={['Vendor']}><ApiVendorOrders /></ProtectedRoute>} />
        <Route path="/vendor/revenue" element={<ProtectedRoute allowedRoles={['Vendor']}><ApiVendorRevenue /></ProtectedRoute>} />
        <Route path="/admin/vendors" element={<ProtectedRoute allowedRoles={['Admin']}><ApiAdminVendors /></ProtectedRoute>} />
        <Route path="/admin/categories" element={<ProtectedRoute allowedRoles={['Admin']}><ApiAdminCategories /></ProtectedRoute>} />
        <Route path="/admin/reports" element={<ProtectedRoute allowedRoles={['Admin']}><ApiAdminReports /></ProtectedRoute>} />
        <Route path="/admin/orders" element={<ProtectedRoute allowedRoles={['Admin']}><ApiAdminOrders /></ProtectedRoute>} />
        <Route path="/admin/disputes" element={<ProtectedRoute allowedRoles={['Admin']}><ApiAdminDisputes /></ProtectedRoute>} />
        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/admin-dashboard" element={<ProtectedRoute allowedRoles={['Admin']}><AdminDashboard /></ProtectedRoute>} />
        <Route path="/vendor-dashboard" element={<ProtectedRoute allowedRoles={['Vendor']}><VendorDashboard /></ProtectedRoute>} />
        <Route path="/customer-dashboard" element={<ProtectedRoute allowedRoles={['Customer']}><CustomerDashboard /></ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/products" replace />} />
      </Routes>
    </>
  );
}
