import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, test } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import CustomerAccountNav from './CustomerAccountNav';

describe('CustomerAccountNav', () => {
  test('keeps the full customer navigation by default', () => {
    render(<MemoryRouter><CustomerAccountNav active="profile" /></MemoryRouter>);
    expect(screen.getByRole('button', { name: 'Profile' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('button', { name: 'Addresses' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Orders' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Reviews' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Returns' })).toBeInTheDocument();
  });
  test('supports a mode-specific list without exposing unavailable account pages', () => {
    const items = [{ id: 'orders', label: 'Orders', path: '/order-history' }];
    render(<MemoryRouter><CustomerAccountNav active="orders" items={items} /></MemoryRouter>);
    expect(screen.getByRole('button', { name: 'Orders' })).toHaveAttribute('aria-current', 'page');
    expect(screen.queryByRole('button', { name: 'Profile' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Addresses' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Reviews' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Returns' })).not.toBeInTheDocument();
  });
});