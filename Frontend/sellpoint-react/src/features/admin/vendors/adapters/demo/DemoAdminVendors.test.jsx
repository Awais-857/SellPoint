import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import DemoAdminVendors from './DemoAdminVendors';
import { useDemo } from '../../../../../demo/DemoProvider';
import api from '../../../../../services/api';

vi.mock('../../../../../demo/DemoProvider', () => ({ useDemo: vi.fn() }));
vi.mock('../../../../../demo/DemoDashboardChrome', () => ({ DemoDashboardChrome: () => <div>Demo navigation</div> }));
vi.mock('../../../../../services/api', () => ({ get: vi.fn(), post: vi.fn(), put: vi.fn() }));

let state;
const updateDemoState = vi.fn(updater => { state = updater(state); });
const seed = {
  vendors: [
    { vendorId: 104, userId: 204, businessName: 'The Style Corner', ownerName: 'Ayesha Noor', email: 'style@example.test', status: 'Pending', isActive: true, joinedAt: '2026-03-04' },
    { vendorId: 101, userId: 201, businessName: 'Nova Tech Store', ownerName: 'Hamza Ali', email: 'nova@example.test', status: 'Approved', isActive: true, joinedAt: '2026-01-12' }
  ]
};

beforeEach(() => { vi.clearAllMocks(); state = { vendors: seed.vendors.map(vendor => ({ ...vendor })) }; useDemo.mockReturnValue({ demoState: state, updateDemoState }); });

describe('DemoAdminVendors', () => {
  test('renders demo vendors and rejects with a reason without API requests', async () => {
    render(<DemoAdminVendors/>);
    expect(screen.getByText('The Style Corner')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /reject/i }));
    fireEvent.change(screen.getByLabelText('Rejection reason'), { target: { value: 'Missing documents' } });
    fireEvent.click(screen.getByRole('button', { name: 'Confirm rejection' }));
    await waitFor(() => expect(state.vendors[0]).toMatchObject({ status: 'Rejected', rejectionReason: 'Missing documents' }));
    expect(api.get).not.toHaveBeenCalled();
    expect(api.post).not.toHaveBeenCalled();
    expect(api.put).not.toHaveBeenCalled();
  });

  test('approves a pending vendor in browser-local state without API calls', async () => {
    render(<DemoAdminVendors/>);
    fireEvent.click(screen.getByRole('button', { name: /approve/i }));
    fireEvent.click(screen.getByRole('button', { name: 'Confirm approval' }));
    await waitFor(() => expect(state.vendors[0]).toMatchObject({ status: 'Approved', isActive: true }));
    expect(api.get).not.toHaveBeenCalled();
    expect(api.post).not.toHaveBeenCalled();
    expect(api.put).not.toHaveBeenCalled();
  });

  test('suspends an approved vendor in browser-local state without API calls', async () => {
    render(<DemoAdminVendors/>);
    fireEvent.click(screen.getByRole('button', { name: 'Suspend' }));
    fireEvent.click(screen.getByRole('button', { name: 'Confirm' }));
    await waitFor(() => expect(state.vendors[1].isActive).toBe(false));
    expect(api.get).not.toHaveBeenCalled();
    expect(api.post).not.toHaveBeenCalled();
    expect(api.put).not.toHaveBeenCalled();
  });
});
