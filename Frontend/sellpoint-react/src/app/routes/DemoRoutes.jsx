import React, { useEffect, useRef } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useDemo } from '../../demo/DemoProvider';
import { DemoCustomerRoute, DemoSessionRoute, DemoVendorRoute, DemoAdminRoute } from '../guards/RouteGuards';


const DemoPortal = React.lazy(() => import('../../demo/DemoPortal').then((module) => ({ default: module.DemoPortal })));
const DemoWishlist = React.lazy(() => import('../../features/wishlist/adapters/demo/DemoWishlist'));
const DemoCustomerProfilePage = React.lazy(() => import('../../demo/DemoCustomerAccountPages').then((module) => ({ default: module.DemoCustomerProfilePage })));
const DemoCustomerAddressesPage = React.lazy(() => import('../../demo/DemoCustomerAccountPages').then((module) => ({ default: module.DemoCustomerAddressesPage })));
const DemoCustomerDashboard = React.lazy(() => import('../../demo/DemoCustomerDashboard').then((module) => ({ default: module.DemoCustomerDashboard })));
const DemoCustomerReviewsPage = React.lazy(() => import('../../demo/DemoReviewPages').then((module) => ({ default: module.DemoCustomerReviewsPage })));
const DemoReviewForm = React.lazy(() => import('../../demo/DemoReviewPages').then((module) => ({ default: module.DemoReviewForm })));
const DemoVendorReviewsPage = React.lazy(() => import('../../demo/DemoReviewPages').then((module) => ({ default: module.DemoVendorReviewsPage })));
const DemoCustomerReturns = React.lazy(() => import('../../demo/DemoReturnPages').then((module) => ({ default: module.DemoCustomerReturns })));
const DemoVendorReturns = React.lazy(() => import('../../demo/DemoReturnPages').then((module) => ({ default: module.DemoVendorReturns })));
const DemoAdminReturns = React.lazy(() => import('../../features/admin/returns/adapters/demo/DemoAdminReturns'));
const DemoVendorStoreProfile = React.lazy(() => import('../../demo/DemoStorePages').then((module) => ({ default: module.DemoVendorStoreProfile })));
const DemoStoreListing = React.lazy(() => import('../../features/stores/adapters/demo/DemoStoreListing'));
const DemoStoreDetail = React.lazy(() => import('../../features/stores/adapters/demo/DemoStoreDetail'));
const DemoOrderConfirmation = React.lazy(() => import('../../features/orders/adapters/demo/DemoOrderConfirmation'));
const DemoOrderTracking = React.lazy(() => import('../../demo/DemoCustomerPages').then((module) => ({ default: module.DemoOrderTracking })));
const DemoCheckout = React.lazy(() => import('../../features/cart-checkout/adapters/demo/DemoCheckout'));
const DemoOrderHistory = React.lazy(() => import('../../features/orders/adapters/demo/DemoOrderHistory'));
const DemoOrderDetail = React.lazy(() => import('../../features/orders/adapters/demo/DemoOrderDetail'));
const DemoVendorDashboard = React.lazy(() => import('../../demo/DemoVendorDashboard').then((module) => ({ default: module.DemoVendorDashboard })));
const DemoVendorProducts = React.lazy(() => import('../../features/vendor/products/adapters/demo/DemoVendorProducts'));
const DemoVendorOrders = React.lazy(() => import('../../features/vendor/orders/adapters/demo/DemoVendorOrders'));
const DemoVendorRevenue = React.lazy(() => import('../../features/vendor/revenue/adapters/demo/DemoVendorRevenue'));
const DemoAdminDashboard = React.lazy(() => import('../../demo/DemoAdminPages').then((module) => ({ default: module.DemoAdminDashboard })));
const DemoAdminProducts = React.lazy(() => import('../../demo/DemoAdminPages').then((module) => ({ default: module.DemoAdminProducts })));
const DemoAdminReports = React.lazy(() => import('../../features/admin/reports/adapters/demo/DemoAdminReports'));
const DemoAdminDisputes = React.lazy(() => import('../../features/admin/disputes/adapters/demo/DemoAdminDisputes'));
const DemoAdminOrders = React.lazy(() => import('../../features/admin/orders/adapters/demo/DemoAdminOrders'));
const DemoAdminCategories = React.lazy(() => import('../../features/admin/categories/adapters/demo/DemoAdminCategories'));
const DemoAdminVendors = React.lazy(() => import('../../features/admin/vendors/adapters/demo/DemoAdminVendors'));
const DemoAdminPayments = React.lazy(() => import('../../features/admin/payments/adapters/demo/DemoAdminPayments'));
const DemoAdminCoupons = React.lazy(() => import('../../features/admin/coupons/adapters/demo/DemoAdminCoupons'));
const DemoAdminReviews = React.lazy(() => import('../../features/admin/reviews/adapters/demo/DemoAdminReviews'));
const DemoMarketplaceHome = React.lazy(() => import('../../features/marketplace/adapters/demo/DemoMarketplaceHome'));
const DemoProductListing = React.lazy(() => import('../../features/catalog/adapters/demo/DemoProductListing'));
const DemoProductDetail = React.lazy(() => import('../../features/product-details/adapters/demo/DemoProductDetail'));
const DemoCart = React.lazy(() => import('../../features/cart-checkout/adapters/demo/DemoCart'));
const CustomerInfoPage = React.lazy(() => import('../../components/CustomerInfoPage'));

function DemoCustomerLanding() {
  const { session, beginSession } = useDemo();
  const initializedDefaultSession = useRef(false);

  useEffect(() => {
    if (initializedDefaultSession.current) return;

    initializedDefaultSession.current = true;
    if (!session) beginSession('Customer');
  }, [session, beginSession]);

  if (!session) return null;

  return <DemoCustomerRoute><DemoMarketplaceHome /></DemoCustomerRoute>;
}

export default function DemoRoutes() {
  return (
    <Routes>
      <Route path="/demo" element={<DemoPortal />} />
      <Route path="/" element={<DemoCustomerLanding />} />
      <Route path="/products" element={<DemoCustomerRoute><DemoProductListing /></DemoCustomerRoute>} />
      <Route path="/stores" element={<DemoSessionRoute><DemoStoreListing /></DemoSessionRoute>} />
      <Route path="/store/:vendorId" element={<DemoSessionRoute><DemoStoreDetail /></DemoSessionRoute>} />
      <Route path="/product/:id" element={<DemoSessionRoute><DemoProductDetail /></DemoSessionRoute>} />
      <Route path="/cart" element={<DemoCustomerRoute><DemoCart /></DemoCustomerRoute>} />
      <Route path="/wishlist" element={<DemoCustomerRoute><DemoWishlist /></DemoCustomerRoute>} />
      <Route path="/about" element={<DemoCustomerRoute><CustomerInfoPage /></DemoCustomerRoute>} />
      <Route path="/support" element={<DemoCustomerRoute><CustomerInfoPage /></DemoCustomerRoute>} />
      <Route path="/contact" element={<DemoCustomerRoute><CustomerInfoPage /></DemoCustomerRoute>} />
      <Route path="/privacy" element={<DemoCustomerRoute><CustomerInfoPage /></DemoCustomerRoute>} />
      <Route path="/terms" element={<DemoCustomerRoute><CustomerInfoPage /></DemoCustomerRoute>} />
      <Route path="/customer-dashboard" element={<DemoCustomerRoute><DemoCustomerDashboard /></DemoCustomerRoute>} />
      <Route path="/customer/profile" element={<DemoCustomerRoute><DemoCustomerProfilePage /></DemoCustomerRoute>} />
      <Route path="/customer/addresses" element={<DemoCustomerRoute><DemoCustomerAddressesPage /></DemoCustomerRoute>} />
      <Route path="/customer/reviews" element={<DemoCustomerRoute><DemoCustomerReviewsPage /></DemoCustomerRoute>} />
      <Route path="/customer/returns" element={<DemoCustomerRoute><DemoCustomerReturns /></DemoCustomerRoute>} />
      <Route path="/product/:id/review" element={<DemoCustomerRoute><DemoReviewForm /></DemoCustomerRoute>} />
      <Route path="/checkout" element={<DemoCustomerRoute><DemoCheckout /></DemoCustomerRoute>} />
      <Route path="/order-confirmation/:id" element={<DemoCustomerRoute><DemoOrderConfirmation /></DemoCustomerRoute>} />
      <Route path="/order-history" element={<DemoCustomerRoute><DemoOrderHistory /></DemoCustomerRoute>} />
      <Route path="/order-detail/:id" element={<DemoCustomerRoute><DemoOrderDetail /></DemoCustomerRoute>} />
      <Route path="/order-tracking/:id" element={<DemoCustomerRoute><DemoOrderTracking /></DemoCustomerRoute>} />
      <Route path="/vendor-dashboard" element={<DemoVendorRoute><DemoVendorDashboard /></DemoVendorRoute>} />
      <Route path="/vendor/products" element={<DemoVendorRoute><DemoVendorProducts /></DemoVendorRoute>} />
      <Route path="/vendor/store-profile" element={<DemoVendorRoute><DemoVendorStoreProfile /></DemoVendorRoute>} />
      <Route path="/vendor/orders" element={<DemoVendorRoute><DemoVendorOrders /></DemoVendorRoute>} />
      <Route path="/vendor/reviews" element={<DemoVendorRoute><DemoVendorReviewsPage /></DemoVendorRoute>} />
      <Route path="/vendor/returns" element={<DemoVendorRoute><DemoVendorReturns /></DemoVendorRoute>} />
      <Route path="/vendor/revenue" element={<DemoVendorRoute><DemoVendorRevenue /></DemoVendorRoute>} />
      <Route path="/admin-dashboard" element={<DemoAdminRoute><DemoAdminDashboard /></DemoAdminRoute>} />
      <Route path="/admin/vendors" element={<DemoAdminRoute><DemoAdminVendors /></DemoAdminRoute>} />
      <Route path="/admin/products" element={<DemoAdminRoute><DemoAdminProducts /></DemoAdminRoute>} />
      <Route path="/admin/categories" element={<DemoAdminRoute><DemoAdminCategories /></DemoAdminRoute>} />
      <Route path="/admin/orders" element={<DemoAdminRoute><DemoAdminOrders /></DemoAdminRoute>} />
      <Route path="/admin/payments" element={<DemoAdminRoute><DemoAdminPayments /></DemoAdminRoute>} />
      <Route path="/admin/coupons" element={<DemoAdminRoute><DemoAdminCoupons /></DemoAdminRoute>} />
      <Route path="/admin/disputes" element={<DemoAdminRoute><DemoAdminDisputes /></DemoAdminRoute>} />
      <Route path="/admin/reviews" element={<DemoAdminRoute><DemoAdminReviews /></DemoAdminRoute>} />
      <Route path="/admin/returns" element={<DemoAdminRoute><DemoAdminReturns /></DemoAdminRoute>} />
      <Route path="/admin/reports" element={<DemoAdminRoute><DemoAdminReports /></DemoAdminRoute>} />
      <Route path="*" element={<Navigate to="/demo" replace />} />
    </Routes>
  );
}
