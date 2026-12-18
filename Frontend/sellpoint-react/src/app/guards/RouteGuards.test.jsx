import React from 'react';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

const { mockSession } = vi.hoisted(() => ({ mockSession: { current: null } }));

vi.mock('../../demo/DemoProvider', () => ({
  useDemo: () => ({ session: mockSession.current }),
}));

import {
  PublicRoute,
  ProtectedRoute,
  DemoCustomerRoute,
  DemoSessionRoute,
  DemoVendorRoute,
  DemoAdminRoute,
} from './RouteGuards';

function renderGuard(guard, { path = '/protected', token = null, userType = null, session = null } = {}) {
  mockSession.current = session;

  if (token === null) localStorage.removeItem('token');
  else localStorage.setItem('token', token);

  if (userType === null) localStorage.removeItem('userType');
  else localStorage.setItem('userType', userType);

  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/protected" element={guard(<h1>Protected content</h1>)} />
        <Route path="/login" element={<h1>Login page</h1>} />
        <Route path="/demo" element={<h1>Demo portal</h1>} />
        <Route path="/admin-dashboard" element={<h1>Admin dashboard</h1>} />
        <Route path="/vendor-dashboard" element={<h1>Vendor dashboard</h1>} />
        <Route path="/customer-dashboard" element={<h1>Customer dashboard</h1>} />
        <Route path="/products" element={<h1>Products page</h1>} />
      </Routes>
    </MemoryRouter>
  );
}

describe('route guards', () => {
  afterEach(() => {
    cleanup();
    localStorage.clear();
    mockSession.current = null;
  });

  test('PublicRoute redirects an authenticated vendor to the vendor dashboard', () => {
    renderGuard((children) => <PublicRoute>{children}</PublicRoute>, {
      token: 'test-token',
      userType: 'Vendor',
    });
    expect(screen.getByRole('heading', { name: 'Vendor dashboard' })).toBeInTheDocument();
  });

  test('ProtectedRoute redirects unauthenticated users to login', () => {
    renderGuard((children) => <ProtectedRoute>{children}</ProtectedRoute>);
    expect(screen.getByRole('heading', { name: 'Login page' })).toBeInTheDocument();
  });

  test('ProtectedRoute renders content for an allowed role', () => {
    renderGuard((children) => <ProtectedRoute allowedRoles={['Customer']}>{children}</ProtectedRoute>, {
      token: 'test-token',
      userType: 'Customer',
    });
    expect(screen.getByRole('heading', { name: 'Protected content' })).toBeInTheDocument();
  });

  test('DemoCustomerRoute redirects a missing session to the Demo portal', () => {
    renderGuard((children) => <DemoCustomerRoute>{children}</DemoCustomerRoute>);
    expect(screen.getByRole('heading', { name: 'Demo portal' })).toBeInTheDocument();
  });

  test('DemoCustomerRoute redirects a vendor to the vendor dashboard', () => {
    renderGuard((children) => <DemoCustomerRoute>{children}</DemoCustomerRoute>, {
      session: { role: 'Vendor' },
    });
    expect(screen.getByRole('heading', { name: 'Vendor dashboard' })).toBeInTheDocument();
  });

  test('DemoSessionRoute allows any active Demo role', () => {
    renderGuard((children) => <DemoSessionRoute>{children}</DemoSessionRoute>, {
      session: { role: 'Vendor' },
    });
    expect(screen.getByRole('heading', { name: 'Protected content' })).toBeInTheDocument();
  });

  test('DemoVendorRoute redirects a customer to the products page', () => {
    renderGuard((children) => <DemoVendorRoute>{children}</DemoVendorRoute>, {
      session: { role: 'Customer' },
    });
    expect(screen.getByRole('heading', { name: 'Products page' })).toBeInTheDocument();
  });

  test('DemoAdminRoute redirects a vendor to the vendor dashboard', () => {
    renderGuard((children) => <DemoAdminRoute>{children}</DemoAdminRoute>, {
      session: { role: 'Vendor' },
    });
    expect(screen.getByRole('heading', { name: 'Vendor dashboard' })).toBeInTheDocument();
  });
});
