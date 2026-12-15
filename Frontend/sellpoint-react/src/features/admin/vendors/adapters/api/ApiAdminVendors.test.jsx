import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import ApiAdminVendors from './ApiAdminVendors';
import api from '../../../../../services/api';

vi.mock('../../../../../services/api', () => ({ get: vi.fn(), post: vi.fn(), put: vi.fn() }));
vi.mock('react-router-dom', () => ({ useNavigate: () => vi.fn() }));
vi.mock('../../../../../components/DashboardShell', () => ({ default: () => <div>Admin navigation</div> }));

const vendor = { userId: 204, businessName: 'The Style Corner', ownerName: 'Ayesha Noor', email: 'style@example.test', approvalStatus: 'Pending', isActive: true };

beforeEach(() => { vi.clearAllMocks(); api.get.mockResolvedValue({ data: [vendor] }); api.post.mockResolvedValue({ status: 200 }); api.put.mockResolvedValue({ status: 200 }); });

describe('ApiAdminVendors', () => {
  test('loads vendor records from the admin endpoint', async () => {
    render(<ApiAdminVendors/>);
    expect(await screen.findByText('The Style Corner')).toBeTruthy();
    expect(api.get).toHaveBeenCalledWith('/admin/vendors');
  });

  test('posts approval with the existing API contract and refreshes the list', async () => {
    render(<ApiAdminVendors/>);
    await screen.findByText('The Style Corner');
    fireEvent.click(screen.getByRole('button', { name: 'Approve' }));
    fireEvent.click(screen.getByRole('button', { name: 'Confirm approval' }));
    await waitFor(() => expect(api.post).toHaveBeenCalledWith('/admin/vendors/approve', { userId: 204, status: 'Approved' }));
    await waitFor(() => expect(api.get).toHaveBeenCalledTimes(2));
  });

  test('posts rejection reason using the existing API contract and refreshes', async () => {
    render(<ApiAdminVendors/>);
    await screen.findByText('The Style Corner');
    fireEvent.click(screen.getByRole('button', { name: 'Reject' }));
    fireEvent.change(screen.getByLabelText('Rejection reason'), { target: { value: 'Incomplete paperwork' } });
    fireEvent.click(screen.getByRole('button', { name: 'Confirm rejection' }));
    await waitFor(() => expect(api.post).toHaveBeenCalledWith('/admin/vendors/reject', { userId: 204, status: 'Rejected', rejectionReason: 'Incomplete paperwork' }));
    await waitFor(() => expect(api.get).toHaveBeenCalledTimes(2));
  });

  test('toggles vendor active state through the existing endpoint', async () => {
    api.get.mockResolvedValue({ data: [{ ...vendor, approvalStatus: 'Approved', isActive: true }] });
    render(<ApiAdminVendors/>);
    await screen.findByText('The Style Corner');
    fireEvent.click(screen.getByRole('button', { name: 'Suspend' }));
    fireEvent.click(screen.getByRole('button', { name: 'Confirm' }));
    await waitFor(() => expect(api.put).toHaveBeenCalledWith('/admin/vendors/204/toggle-status'));
  });

  test('shows load errors and retries the existing endpoint', async () => {
    api.get.mockRejectedValueOnce({ response: { data: { message: 'Vendor load failed' } } });
    render(<ApiAdminVendors/>);
    expect((await screen.findByRole('alert')).textContent).toContain('Vendor load failed');
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
    await waitFor(() => expect(api.get).toHaveBeenCalledTimes(2));
  });

  test('keeps the rejection dialog open and reports API decision errors', async () => {
    api.post.mockRejectedValueOnce({ response: { data: { message: 'Rejection was not saved' } } });
    render(<ApiAdminVendors/>);
    await screen.findByText('The Style Corner');
    fireEvent.click(screen.getByRole('button', { name: /reject/i }));
    fireEvent.change(screen.getByLabelText('Rejection reason'), { target: { value: 'Incomplete paperwork' } });
    fireEvent.click(screen.getByRole('button', { name: 'Confirm rejection' }));
    expect((await screen.findByText('Rejection was not saved')).textContent).toContain('Rejection was not saved');
    expect(screen.getByRole('heading', { name: 'Reject vendor application' })).toBeTruthy();
  });
});
