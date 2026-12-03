import React from 'react';
import { Navigate } from 'react-router-dom';

function ProtectedRoute({ children, allowedRoles = [] }) {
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

export default ProtectedRoute;
