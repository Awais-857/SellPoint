import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import AdminVendorsView from './AdminVendorsView';

const vendors = [
  { userId: 1, businessName: 'Pending Store', ownerName: 'Sam', email: 'sam@example.test', approvalStatus: 'Pending', isActive: true, registeredDate: '2026-01-01' },
  { userId: 2, businessName: 'Active Store', ownerName: 'Alex', email: 'alex@example.test', approvalStatus: 'Approved', isActive: true, registeredDate: '2026-01-02', taxId: 'T-22' },
  { userId: 3, businessName: 'Suspended Store', ownerName: 'Lee', email: 'lee@example.test', approvalStatus: 'Approved', isActive: false },
  { userId: 4, businessName: 'Rejected Store', ownerName: 'Jo', email: 'jo@example.test', approvalStatus: 'Rejected', isActive: false, rejectionReason: 'Missing documents' }
];
const props = { vendors, loading: false, onApprove: jest.fn().mockResolvedValue(), onReject: jest.fn().mockResolvedValue(), onToggleStatus: jest.fn().mockResolvedValue() };

beforeEach(() => jest.clearAllMocks());

describe('AdminVendorsView', () => {
  test('shows vendor summary and all vendor states', () => {
    render(<AdminVendorsView {...props}/>);
    expect(screen.getByText('Total vendors').nextSibling).toHaveTextContent('4');
    expect(screen.getByText('Pending approval').nextSibling).toHaveTextContent('1');
    expect(screen.getByText('Active vendors').nextSibling).toHaveTextContent('1');
    expect(screen.getByText('Suspended Store')).toBeInTheDocument();
    expect(screen.getByText('Rejected Store')).toBeInTheDocument();
  });

  test.each([['pending','Pending Store'],['approved','Active Store'],['rejected','Rejected Store'],['suspended','Suspended Store']])('filters %s vendors', (filter, name) => {
    render(<AdminVendorsView {...props}/>);
    fireEvent.click(screen.getByRole('button', { name: new RegExp(filter, 'i') }));
    expect(screen.getByText(name)).toBeInTheDocument();
    if (name !== 'Pending Store') expect(screen.queryByText('Pending Store')).not.toBeInTheDocument();
  });

  test('opens details using only available vendor data', () => {
    render(<AdminVendorsView {...props}/>);
    fireEvent.click(screen.getAllByRole('button', { name: 'View' })[0]);
    expect(screen.getByRole('dialog', { name: 'Pending Store' })).toBeInTheDocument();
    expect(screen.getByText('sam@example.test')).toBeInTheDocument();
  });

  test('uses a rejection form and requires a reason instead of showing approval', async () => {
    render(<AdminVendorsView {...props}/>);
    fireEvent.click(screen.getAllByRole('button', { name: /reject/i })[0]);
    expect(screen.getByRole('heading', { name: 'Reject vendor application' })).toBeInTheDocument();
    expect(screen.getByLabelText('Rejection reason')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Confirm rejection' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Please provide a rejection reason.');
    fireEvent.change(screen.getByLabelText('Rejection reason'), { target: { value: 'Incomplete verification' } });
    fireEvent.click(screen.getByRole('button', { name: 'Confirm rejection' }));
    await waitFor(() => expect(props.onReject).toHaveBeenCalledWith(vendors[0], 'Incomplete verification'));
  });

  test('confirms approval with the correct action', async () => {
    render(<AdminVendorsView {...props}/>);
    fireEvent.click(screen.getAllByRole('button', { name: /approve/i })[0]);
    expect(screen.getByRole('heading', { name: 'Approve vendor' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Confirm approval' }));
    await waitFor(() => expect(props.onApprove).toHaveBeenCalledWith(vendors[0]));
  });

  test('calls suspend and activate actions for approved vendors', async () => {
    render(<AdminVendorsView {...props}/>);
    fireEvent.click(screen.getByRole('button', { name: 'Suspend' }));
    fireEvent.click(screen.getByRole('button', { name: 'Activate' }));
    await waitFor(() => expect(props.onToggleStatus).toHaveBeenCalledTimes(2));
  });

  test('shows loading, empty and retry states', () => {
    const { rerender } = render(<AdminVendorsView {...props} loading/>);
    expect(screen.getByRole('status')).toHaveTextContent('Loading vendors');
    rerender(<AdminVendorsView {...props} vendors={[]}/>);
    expect(screen.getByRole('status')).toHaveTextContent('No vendors found');
    const retry = jest.fn();
    rerender(<AdminVendorsView {...props} error="Could not load" onRetry={retry}/>);
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(retry).toHaveBeenCalledTimes(1);
  });
});
