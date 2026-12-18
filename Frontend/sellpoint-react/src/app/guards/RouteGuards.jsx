import React from 'react';
import { Navigate } from 'react-router-dom';
import { useDemo } from '../../demo/DemoProvider';

// API Mode: redirect authenticated users away from public auth pages.
export function PublicRoute({ children }) {
  const token = localStorage.getItem('token');
  const userType = localStorage.getItem('userType');

  if (token) {
    switch (userType) {
      case 'Admin':
        return <Navigate to="/admin-dashboard" replace />;
      case 'Vendor':
        return <Navigate to="/vendor-dashboard" replace />;
      default:
        return <Navigate to="/customer-dashboard" replace />;
    }
  }

  return children;
}

// API Mode: protect routes using the real JWT session stored by the API client.
export function ProtectedRoute({ children, allowedRoles = [] }) {
  const token = localStorage.getItem('token');
  const userType = localStorage.getItem('userType');

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(userType)) {
    if (userType === 'Admin') return <Navigate to="/admin-dashboard" replace />;
    if (userType === 'Vendor') return <Navigate to="/vendor-dashboard" replace />;
    if (userType === 'Customer') return <Navigate to="/customer-dashboard" replace />;
    return <Navigate to="/login" replace />;
  }

  return children;
}

// Demo Mode: protect the customer experience using the simulated Demo session.
export function DemoCustomerRoute({ children }) {
  const { session } = useDemo();

  if (!session) return <Navigate to="/demo" replace />;
  if (session.role !== 'Customer') {
    return <Navigate to={session.role === 'Admin' ? '/admin-dashboard' : '/vendor-dashboard'} replace />;
  }

  return children;
}

// Demo Mode: require any simulated Demo session.
export function DemoSessionRoute({ children }) {
  const { session } = useDemo();
  if (!session) return <Navigate to="/demo" replace />;
  return children;
}

// Demo Mode: protect vendor-only pages.
export function DemoVendorRoute({ children }) {
  const { session } = useDemo();

  if (!session) return <Navigate to="/demo" replace />;
  if (session.role !== 'Vendor') {
    return <Navigate to={session.role === 'Admin' ? '/admin-dashboard' : '/products'} replace />;
  }

  return children;
}

// Demo Mode: protect admin-only pages.
export function DemoAdminRoute({ children }) {
  const { session } = useDemo();

  if (!session) return <Navigate to="/demo" replace />;
  if (session.role !== 'Admin') {
    return <Navigate to={session.role === 'Vendor' ? '/vendor-dashboard' : '/products'} replace />;
  }

  return children;
}
