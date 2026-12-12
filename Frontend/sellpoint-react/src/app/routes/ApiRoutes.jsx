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
import OrderConfirmation from '../../components/OrderConfirmation';
import ApiOrderHistory from '../../features/orders/adapters/api/ApiOrderHistory';
import ApiOrderDetail from '../../features/orders/adapters/api/ApiOrderDetail';
import VendorProducts from '../../components/VendorProducts';
import VendorOrders from '../../components/VendorOrders';
import VendorRevenue from '../../components/VendorRevenue';
import AdminVendors from '../../components/AdminVendors';
import AdminCategories from '../../components/AdminCategories';
import AdminReports from '../../components/AdminReports';
import AdminOrders from '../../components/AdminOrders';
import AdminDisputes from '../../components/AdminDisputes';
import ReviewForm from '../../components/ReviewForm';
import AdminReviews from '../../components/AdminReviews';
import OrderTracking from '../../components/OrderTracking';
import CustomerInfoPage from '../../components/CustomerInfoPage';
import { ApiStoresPage, ApiStorePage, ApiWishlistPage } from '../../components/CustomerMarketplacePages';
import { PublicRoute, ProtectedRoute } from '../guards/RouteGuards';

export default function ApiRoutes() {
  return (
    <>
      <ServerWakeUpBanner />
      <Routes>
        {/* Public authentication routes */}
        <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
        <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
        <Route path="/forgot-password" element={<PublicRoute><ForgotPassword /></PublicRoute>} />
        <Route path="/reset-password" element={<PublicRoute><ResetPassword /></PublicRoute>} />

        {/* Existing API Mode routes */}
        <Route path="/admin/reviews" element={<ProtectedRoute allowedRoles={['Admin']}><AdminReviews /></ProtectedRoute>} />
        <Route path="/order-tracking/:id" element={<ProtectedRoute allowedRoles={['Customer']}><OrderTracking /></ProtectedRoute>} />

        {/* Public marketplace */}
        <Route path="/" element={<ApiMarketplaceHome />} />
        <Route path="/products" element={<ApiProductListing />} />
        <Route path="/stores" element={<ApiStoresPage />} />
        <Route path="/store/:vendorId" element={<ApiStorePage />} />
        <Route path="/about" element={<CustomerInfoPage />} />
        <Route path="/support" element={<CustomerInfoPage />} />
        <Route path="/contact" element={<CustomerInfoPage />} />
        <Route path="/privacy" element={<CustomerInfoPage />} />
        <Route path="/terms" element={<CustomerInfoPage />} />
        <Route path="/product/:id" element={<ApiProductDetail />} />
        <Route path="/wishlist" element={<ProtectedRoute allowedRoles={['Customer']}><ApiWishlistPage /></ProtectedRoute>} />

        {/* Customer routes */}
        <Route path="/cart" element={<ApiCart />} />
        <Route path="/checkout" element={<ProtectedRoute allowedRoles={['Customer']}><ApiCheckout /></ProtectedRoute>} />
        <Route path="/order-confirmation/:id" element={<ProtectedRoute allowedRoles={['Customer']}><OrderConfirmation /></ProtectedRoute>} />
        <Route path="/order-history" element={<ProtectedRoute allowedRoles={['Customer']}><ApiOrderHistory /></ProtectedRoute>} />
        <Route path="/product/:id/review" element={<ProtectedRoute allowedRoles={['Customer']}><ReviewForm /></ProtectedRoute>} />
        <Route path="/order-detail/:id" element={<ProtectedRoute allowedRoles={['Customer']}><ApiOrderDetail /></ProtectedRoute>} />

        {/* Vendor routes */}
        <Route path="/vendor/products" element={<ProtectedRoute allowedRoles={['Vendor']}><VendorProducts /></ProtectedRoute>} />
        <Route path="/vendor/orders" element={<ProtectedRoute allowedRoles={['Vendor']}><VendorOrders /></ProtectedRoute>} />
        <Route path="/vendor/revenue" element={<ProtectedRoute allowedRoles={['Vendor']}><VendorRevenue /></ProtectedRoute>} />

        {/* Admin routes */}
        <Route path="/admin/vendors" element={<ProtectedRoute allowedRoles={['Admin']}><AdminVendors /></ProtectedRoute>} />
        <Route path="/admin/categories" element={<ProtectedRoute allowedRoles={['Admin']}><AdminCategories /></ProtectedRoute>} />
        <Route path="/admin/reports" element={<ProtectedRoute allowedRoles={['Admin']}><AdminReports /></ProtectedRoute>} />
        <Route path="/admin/orders" element={<ProtectedRoute allowedRoles={['Admin']}><AdminOrders /></ProtectedRoute>} />
        <Route path="/admin/disputes" element={<ProtectedRoute allowedRoles={['Admin']}><AdminDisputes /></ProtectedRoute>} />

        {/* Dashboard routes */}
        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/admin-dashboard" element={<ProtectedRoute allowedRoles={['Admin']}><AdminDashboard /></ProtectedRoute>} />
        <Route path="/vendor-dashboard" element={<ProtectedRoute allowedRoles={['Vendor']}><VendorDashboard /></ProtectedRoute>} />
        <Route path="/customer-dashboard" element={<ProtectedRoute allowedRoles={['Customer']}><CustomerDashboard /></ProtectedRoute>} />

        {/* Keep the existing API Mode fallback */}
        <Route path="*" element={<Navigate to="/products" replace />} />
      </Routes>
    </>
  );
}
