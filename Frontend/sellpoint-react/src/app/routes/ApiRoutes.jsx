import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ServerWakeUpBanner from '../../components/ServerWakeUpBanner';
import { PublicRoute, ProtectedRoute } from '../guards/RouteGuards';

const Register = React.lazy(() => import('../../components/Register'));
const Login = React.lazy(() => import('../../components/Login'));
const ForgotPassword = React.lazy(() => import('../../components/ForgotPassword'));
const ResetPassword = React.lazy(() => import('../../components/ResetPassword'));
const Dashboard = React.lazy(() => import('../../components/Dashboard'));
const AdminDashboard = React.lazy(() => import('../../components/AdminDashboard'));
const VendorDashboard = React.lazy(() => import('../../components/VendorDashboard'));
const CustomerDashboard = React.lazy(() => import('../../components/CustomerDashboard'));
const ApiProductListing = React.lazy(() => import('../../features/catalog/adapters/api/ApiProductListing'));
const ApiMarketplaceHome = React.lazy(() => import('../../features/marketplace/adapters/api/ApiMarketplaceHome'));
const ApiProductDetail = React.lazy(() => import('../../features/product-details/adapters/api/ApiProductDetail'));
const ApiCart = React.lazy(() => import('../../features/cart-checkout/adapters/api/ApiCart'));
const ApiCheckout = React.lazy(() => import('../../features/cart-checkout/adapters/api/ApiCheckout'));
const ApiOrderConfirmation = React.lazy(() => import('../../features/orders/adapters/api/ApiOrderConfirmation'));
const ApiOrderHistory = React.lazy(() => import('../../features/orders/adapters/api/ApiOrderHistory'));
const ApiOrderDetail = React.lazy(() => import('../../features/orders/adapters/api/ApiOrderDetail'));
const ApiStoreListing = React.lazy(() => import('../../features/stores/adapters/api/ApiStoreListing'));
const ApiStoreDetail = React.lazy(() => import('../../features/stores/adapters/api/ApiStoreDetail'));
const ApiVendorProducts = React.lazy(() => import('../../features/vendor/products/adapters/api/ApiVendorProducts'));
const ApiVendorOrders = React.lazy(() => import('../../features/vendor/orders/adapters/api/ApiVendorOrders'));
const ApiVendorRevenue = React.lazy(() => import('../../features/vendor/revenue/adapters/api/ApiVendorRevenue'));
const ApiAdminVendors = React.lazy(() => import('../../features/admin/vendors/adapters/api/ApiAdminVendors'));
const ApiAdminCategories = React.lazy(() => import('../../features/admin/categories/adapters/api/ApiAdminCategories'));
const ApiAdminReports = React.lazy(() => import('../../features/admin/reports/adapters/api/ApiAdminReports'));
const ApiAdminOrders = React.lazy(() => import('../../features/admin/orders/adapters/api/ApiAdminOrders'));
const ApiAdminDisputes = React.lazy(() => import('../../features/admin/disputes/adapters/api/ApiAdminDisputes'));
const ReviewForm = React.lazy(() => import('../../components/ReviewForm'));
const AdminReviews = React.lazy(() => import('../../features/admin/reviews/adapters/api/AdminReviews'));
const OrderTracking = React.lazy(() => import('../../components/OrderTracking'));
const CustomerInfoPage = React.lazy(() => import('../../components/CustomerInfoPage'));
const ApiWishlist = React.lazy(() => import('../../features/wishlist/adapters/api/ApiWishlist'));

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
