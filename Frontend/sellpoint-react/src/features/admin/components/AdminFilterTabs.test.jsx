import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import AdminFilterTabs from './AdminFilterTabs';
describe('AdminFilterTabs', () => {
  const filters = [{ value: 'all', label: 'All orders', count: 8 }, { value: 'pending', label: 'Pending', count: 3 }, { value: 'shipped', label: 'Shipped' }];
  it('marks the selected filter and displays optional counts', () => {
    render(<AdminFilterTabs ariaLabel="Order status filters" filters={filters} selectedValue="pending" onChange={vi.fn()} />);
    expect(screen.getByRole('group', { name: 'Order status filters' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Pending 3' }).getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByRole('button', { name: 'All orders 8' }).getAttribute('aria-pressed')).toBe('false');
    expect(screen.getByRole('button', { name: 'Shipped' })).toBeTruthy();
  });
  it('notifies the page when a different filter is selected', () => {
    const onChange = vi.fn();
    render(<AdminFilterTabs filters={filters} selectedValue="all" onChange={onChange} />);
    fireEvent.click(screen.getByRole('button', { name: 'Pending 3' }));
    expect(onChange).toHaveBeenCalledWith('pending');
  });
  it('supports string options without counts', () => {
    render(<AdminFilterTabs filters={['Pending', 'Approved']} selectedValue="Pending" onChange={vi.fn()} />);
    expect(screen.getByRole('button', { name: 'Pending' }).getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByRole('button', { name: 'Approved' }).getAttribute('aria-pressed')).toBe('false');
  });
});
