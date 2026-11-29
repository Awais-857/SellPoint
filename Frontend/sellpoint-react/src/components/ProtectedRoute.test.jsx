import React from 'react';
import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, test } from 'vitest';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';

function renderProtectedRoute({ token = 'test-token', userType = 'Customer', allowedRoles = ['Customer'] } = {}) {
  if (token === null) localStorage.removeItem('token');
  else localStorage.setItem('token', token);

  if (userType === null) localStorage.removeItem('userType');
  else localStorage.setItem('userType', userType);

  return render(
    <MemoryRouter initialEntries={['/protected']}>
      <Routes>
        <Route path="/protected" element={<ProtectedRoute allowedRoles={allowedRoles}><h1>Protected content</h1></ProtectedRoute>} />
        <Route path="/login" element={<h1>Login page</h1>} />
        <Route path="/admin-dashboard" element={<h1>Admin dashboard</h1>} />
        <Route path="/vendor-dashboard" element={<h1>Vendor dashboard</h1>} />
        <Route path="/customer-dashboard" element={<h1>Customer dashboard</h1>} />
      </Routes>
    </MemoryRouter>
  );
}

describe('ProtectedRoute', () => {
  afterEach(() => localStorage.clear());

  test('redirects unauthenticated users to login', () => {
    renderProtectedRoute({ token: null });
    expect(screen.getByRole('heading', { name: 'Login page' })).toBeInTheDocument();
  });

  test('renders content for an allowed role', () => {
    renderProtectedRoute({ userType: 'Vendor', allowedRoles: ['Vendor'] });
    expect(screen.getByRole('heading', { name: 'Protected content' })).toBeInTheDocument();
  });

  test('redirects a customer away from an admin-only route', () => {
    renderProtectedRoute({ userType: 'Customer', allowedRoles: ['Admin'] });
    expect(screen.getByRole('heading', { name: 'Customer dashboard' })).toBeInTheDocument();
  });

  test('redirects users with an unknown role to login', () => {
    renderProtectedRoute({ userType: 'Unknown', allowedRoles: ['Admin'] });
    expect(screen.getByRole('heading', { name: 'Login page' })).toBeInTheDocument();
  });
});
