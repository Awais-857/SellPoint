import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import StatusBadge from './StatusBadge';

describe('StatusBadge', () => {
  it.each([
    ['Approved', 'success'],
    ['Confirmed', 'success'],
    ['Active', 'success'],
    ['Pending', 'warning'],
    ['Under Review', 'warning'],
    ['Escalated', 'warning'],
    ['Refund Pending', 'warning'],
    ['Pending Vendor Review', 'warning'],
    ['Shipped', 'info'],
    ['Refunded', 'info'],
    ['Partially Refunded', 'info'],
    ['Simulated', 'info'],
    ['Approved by Admin', 'success'],
    ['Rejected by Admin', 'danger'],
    ['Rejected', 'danger'],
    ['Removed', 'danger'],
    ['Suspended', 'danger'],
    ['Inactive', 'neutral'],
    ['Unknown status', 'neutral']
  ])('uses the %s semantic tone', (status, tone) => {
    render(<StatusBadge status={status} />);
    const badge = screen.getByText(status);
    expect(badge.className).toContain(`sp-status-badge--${tone}`);
    expect(badge.textContent).toBe(status);
  });

  it('allows a tone override without changing the status label', () => {
    render(<StatusBadge status="Pending" tone="info" />);
    expect(screen.getByText('Pending').className).toContain('sp-status-badge--info');
  });

  it('does not render when no status is provided', () => {
    const { container } = render(<StatusBadge status="" />);
    expect(container.firstChild).toBeNull();
  });
});
