import React, { useEffect, useRef } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { DemoPortal } from '../../demo/DemoPortal';
import { useDemo } from '../../demo/DemoProvider';
import DemoWishlist from '../../features/wishlist/adapters/demo/DemoWishlist';
import { DemoCustomerProfilePage, DemoCustomerAddressesPage } from '../../demo/DemoCustomerAccountPages';
import { DemoCustomerDashboard } from '../../demo/DemoCustomerDashboard';
import { DemoCustomerReviewsPage, DemoReviewForm, DemoVendorReviewsPage } from '../../demo/DemoReviewPages';
import { DemoCustomerReturns, DemoVendorReturns } from '../../demo/DemoReturnPages';
import DemoAdminReturns from '../../features/admin/returns/adapters/demo/DemoAdminReturns';
import { DemoVendorStoreProfile } from '../../demo/DemoStorePages';
import DemoStoreListing from '../../features/stores/adapters/demo/DemoStoreListing';
import DemoStoreDetail from '../../features/stores/adapters/demo/DemoStoreDetail';
import DemoOrderConfirmation from '../../features/orders/adapters/demo/DemoOrderConfirmation';
import { DemoOrderTracking } from '../../demo/DemoCustomerPages';
import DemoCheckout from '../../features/cart-checkout/adapters/demo/DemoCheckout';
import DemoOrderHistory from '../../features/orders/adapters/demo/DemoOrderHistory';
import DemoOrderDetail from '../../features/orders/adapters/demo/DemoOrderDetail';
import { DemoVendorDashboard } from '../../demo/DemoVendorDashboard';
import DemoVendorProducts from '../../features/vendor/products/adapters/demo/DemoVendorProducts';
import DemoVendorOrders from '../../features/vendor/orders/adapters/demo/DemoVendorOrders';
import DemoVendorRevenue from '../../features/vendor/revenue/adapters/demo/DemoVendorRevenue';
import { DemoAdminDashboard, DemoAdminProducts } from '../../demo/DemoAdminPages';
import DemoAdminReports from '../../features/admin/reports/adapters/demo/DemoAdminReports';
import DemoAdminDisputes from '../../features/admin/disputes/adapters/demo/DemoAdminDisputes';
import DemoAdminOrders from '../../features/admin/orders/adapters/demo/DemoAdminOrders';
import DemoAdminCategories from '../../features/admin/categories/adapters/demo/DemoAdminCategories';
import DemoAdminVendors from '../../features/admin/vendors/adapters/demo/DemoAdminVendors';
import DemoAdminPayments from '../../features/admin/payments/adapters/demo/DemoAdminPayments';
import DemoAdminCoupons from '../../features/admin/coupons/adapters/demo/DemoAdminCoupons';
import DemoAdminReviews from '../../features/admin/reviews/adapters/demo/DemoAdminReviews';
import DemoMarketplaceHome from '../../features/marketplace/adapters/demo/DemoMarketplaceHome';
import DemoProductListing from '../../features/catalog/adapters/demo/DemoProductListing';
import DemoProductDetail from '../../features/product-details/adapters/demo/DemoProductDetail';
import DemoCart from '../../features/cart-checkout/adapters/demo/DemoCart';
import CustomerInfoPage from '../../components/CustomerInfoPage';
import { DemoCustomerRoute, DemoSessionRoute, DemoVendorRoute, DemoAdminRoute } from '../guards/RouteGuards';


function DemoCustomerLanding() {
  const { session, beginSession } = useDemo();
  const initializedDefaultSession = useRef(false);

  useEffect(() => {
    if (!session && !initializedDefaultSession.current) {
      initializedDefaultSession.current = true;
      beginSession('Customer');
    }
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
