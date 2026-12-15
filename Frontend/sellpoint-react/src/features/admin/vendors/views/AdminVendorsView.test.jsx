import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import AdminVendorsView from './AdminVendorsView';

const vendors = [
  { userId: 1, businessName: 'Pending Store', ownerName: 'Sam', email: 'sam@example.test', approvalStatus: 'Pending', isActive: true, registeredDate: '2026-01-01' },
  { userId: 2, businessName: 'Active Store', ownerName: 'Alex', email: 'alex@example.test', approvalStatus: 'Approved', isActive: true, registeredDate: '2026-01-02', taxId: 'T-22' },
  { userId: 3, businessName: 'Suspended Store', ownerName: 'Lee', email: 'lee@example.test', approvalStatus: 'Approved', isActive: false },
  { userId: 4, businessName: 'Rejected Store', ownerName: 'Jo', email: 'jo@example.test', approvalStatus: 'Rejected', isActive: false, rejectionReason: 'Missing documents' }
];
const props = { vendors, loading: false, onApprove: vi.fn().mockResolvedValue(), onReject: vi.fn().mockResolvedValue(), onToggleStatus: vi.fn().mockResolvedValue() };

beforeEach(() => vi.clearAllMocks());

describe('AdminVendorsView', () => {
  test('shows vendor summary and all vendor states', () => {
    render(<AdminVendorsView {...props}/>);
    expect(screen.getByText('Total vendors').nextSibling.textContent).toBe('4');
    expect(screen.getByText('Pending approval').nextSibling.textContent).toBe('1');
    expect(screen.getByText('Active vendors').nextSibling.textContent).toBe('1');
    expect(screen.getByText('Suspended Store')).toBeTruthy();
    expect(screen.getByText('Rejected Store')).toBeTruthy();
  });

  test.each([['pending','Pending Store'],['approved','Active Store'],['rejected','Rejected Store'],['suspended','Suspended Store']])('filters %s vendors', (filter, name) => {
    render(<AdminVendorsView {...props}/>);
    fireEvent.click(screen.getByRole('button', { name: new RegExp(filter, 'i') }));
    expect(screen.getByText(name)).toBeTruthy();
    if (name !== 'Pending Store') expect(screen.queryByText('Pending Store')).not.toBeTruthy();
  });

  test('opens details using only available vendor data', () => {
    render(<AdminVendorsView {...props}/>);
    fireEvent.click(screen.getAllByRole('button', { name: 'View' })[0]);
    expect(screen.getByRole('dialog', { name: 'Pending Store' })).toBeTruthy();
    expect(screen.getAllByText('sam@example.test').length).toBeGreaterThan(1);
  });

  test('uses a rejection form and requires a reason instead of showing approval', async () => {
    render(<AdminVendorsView {...props}/>);
    fireEvent.click(screen.getByRole('button', { name: 'Reject' }));
    expect(screen.getByRole('heading', { name: 'Reject vendor application' })).toBeTruthy();
    expect(screen.getByLabelText('Rejection reason')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Confirm rejection' }));
    expect(screen.getByRole('alert').textContent).toContain('Please provide a rejection reason.');
    fireEvent.change(screen.getByLabelText('Rejection reason'), { target: { value: 'Incomplete verification' } });
    fireEvent.click(screen.getByRole('button', { name: 'Confirm rejection' }));
    await waitFor(() => expect(props.onReject).toHaveBeenCalledWith(vendors[0], 'Incomplete verification'));
  });

  test('confirms approval with the correct action', async () => {
    render(<AdminVendorsView {...props}/>);
    fireEvent.click(screen.getByRole('button', { name: 'Approve' }));
    expect(screen.getByRole('heading', { name: 'Approve vendor' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Confirm approval' }));
    await waitFor(() => expect(props.onApprove).toHaveBeenCalledWith(vendors[0]));
  });

  test('calls suspend and activate actions for approved vendors', async () => {
    render(<AdminVendorsView {...props}/>);
    fireEvent.click(screen.getByRole('button', { name: 'Suspend' }));
    expect(screen.getByRole('heading', { name: 'Suspend vendor' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Confirm' }));
    await waitFor(() => expect(props.onToggleStatus).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(screen.queryByRole('heading', { name: 'Suspend vendor' })).toBeNull());
    fireEvent.click(screen.getByRole('button', { name: 'Activate' }));
    fireEvent.click(screen.getByRole('button', { name: 'Confirm' }));
    await waitFor(() => expect(props.onToggleStatus).toHaveBeenCalledTimes(2));
  });

  test('keeps the Demo rejected-vendor re-approval action available when supplied', async () => {
    const onReapproveRejected = vi.fn().mockResolvedValue();
    render(<AdminVendorsView {...props} onReapproveRejected={onReapproveRejected}/>);
    fireEvent.click(screen.getAllByRole('button', { name: 'Approve' })[1]);
    fireEvent.click(screen.getByRole('button', { name: 'Confirm approval' }));
    await waitFor(() => expect(onReapproveRejected).toHaveBeenCalledWith(vendors[3]));
  });

  test('shows loading, empty and retry states', () => {
    const { rerender } = render(<AdminVendorsView {...props} loading/>);
    expect(screen.getByRole('status').textContent).toContain('Loading vendors');
    rerender(<AdminVendorsView {...props} vendors={[]}/>);
    expect(screen.getByRole('status').textContent).toContain('No vendors found');
    const retry = vi.fn();
    rerender(<AdminVendorsView {...props} error="Could not load" onRetry={retry}/>);
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(retry).toHaveBeenCalledTimes(1);
  });
});
