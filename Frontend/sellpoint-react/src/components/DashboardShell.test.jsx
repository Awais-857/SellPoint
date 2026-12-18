import React from 'react';
import { describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ThemeProvider } from '../theme/ThemeProvider';
import DashboardShell from './DashboardShell';

function renderShell(props) {
  return render(
    <MemoryRouter initialEntries={['/admin-dashboard']}>
      <ThemeProvider>
        <DashboardShell role="admin" active="dashboard" displayName="Test Admin" {...props} />
      </ThemeProvider>
    </MemoryRouter>
  );
}

describe('DashboardShell Admin navigation', () => {
  it('shows only supported API Admin destinations outside Demo Mode', () => {
    renderShell();
    const navigation = within(screen.getByRole('complementary', { name: 'Admin navigation' }));
    expect(navigation.getByRole('button', { name: 'Overview' })).toBeTruthy();
    expect(navigation.getByRole('button', { name: 'Vendors' })).toBeTruthy();
    expect(navigation.getByRole('button', { name: 'Categories' })).toBeTruthy();
    expect(navigation.getByRole('button', { name: 'Orders' })).toBeTruthy();
    expect(navigation.getByRole('button', { name: 'Disputes' })).toBeTruthy();
    expect(navigation.getByRole('button', { name: 'Reviews' })).toBeTruthy();
    expect(navigation.getByRole('button', { name: 'Reports' })).toBeTruthy();
    expect(navigation.queryByRole('button', { name: 'Products' })).toBeNull();
    expect(navigation.queryByRole('button', { name: 'Payments' })).toBeNull();
    expect(navigation.queryByRole('button', { name: 'Coupons' })).toBeNull();
    expect(navigation.queryByRole('button', { name: 'Returns' })).toBeNull();
  });

  it('shows the full Admin destination set in Demo Mode', () => {
    renderShell({ isDemo: true });
    const navigation = within(screen.getByRole('complementary', { name: 'Admin navigation' }));
    for (const label of ['Overview', 'Vendors', 'Products', 'Categories', 'Orders', 'Payments', 'Coupons', 'Disputes', 'Reviews', 'Returns', 'Reports']) {
      expect(navigation.getByRole('button', { name: label })).toBeTruthy();
    }
  });

  it('keeps the Vendor navigation unchanged', () => {
    render(
      <MemoryRouter initialEntries={['/vendor-dashboard']}>
        <ThemeProvider>
          <DashboardShell role="vendor" active="dashboard" displayName="Test Vendor" isDemo />
        </ThemeProvider>
      </MemoryRouter>
    );
    const navigation = within(screen.getByRole('complementary', { name: 'Vendor navigation' }));
    for (const label of ['Overview', 'Products', 'Store profile', 'Orders', 'Reviews', 'Returns', 'Revenue']) {
      expect(navigation.getByRole('button', { name: label })).toBeTruthy();
    }
  });
});
