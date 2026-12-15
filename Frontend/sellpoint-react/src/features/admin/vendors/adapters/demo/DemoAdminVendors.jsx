import React, { useMemo, useState } from 'react';
import { useDemo } from '../../../../../demo/DemoProvider';
import { DemoDashboardChrome } from '../../../../../demo/DemoDashboardChrome';
import { toggleVendorActive, updateVendorApproval } from '../../../../../demo/demoAdminService';
import AdminVendorsView from '../../views/AdminVendorsView';

export default function DemoAdminVendors() {
  const { demoState, updateDemoState } = useDemo();
  const [message, setMessage] = useState('');
  const [actionError, setActionError] = useState('');
  const vendors = useMemo(() => demoState.vendors.map(vendor => ({
    userId: vendor.userId,
    businessName: vendor.businessName,
    ownerName: vendor.ownerName,
    email: vendor.email,
    taxId: vendor.taxId,
    businessPhone: vendor.businessPhone || vendor.publicPhone,
    registeredDate: vendor.joinedAt,
    approvalStatus: vendor.status,
    isActive: Boolean(vendor.isActive),
    rejectionReason: vendor.rejectionReason
  })), [demoState.vendors]);

  const decide = (vendor, status, reason = '') => {
    try {
      updateDemoState(current => updateVendorApproval(current, vendor.vendorId, status, reason));
      setActionError('');
      setMessage(status === 'Approved' ? 'Vendor approved successfully.' : 'Vendor rejected successfully.');
      return Promise.resolve();
    } catch (error) { setActionError(error.message); return Promise.reject(error); }
  };
  const toggle = vendor => {
    try {
      updateDemoState(current => toggleVendorActive(current, vendor.vendorId));
      setActionError('');
      setMessage(vendor.isActive ? 'Vendor suspended.' : 'Vendor activated.');
      return Promise.resolve();
    } catch (error) { setActionError(error.message); return Promise.reject(error); }
  };

  return <div className="vendor-dashboard-page">
    <DemoDashboardChrome role="admin" active="vendors"/>
    <div className="sp-admin-page demo-admin-page"><section className="sp-admin-content">
      <AdminVendorsView vendors={vendors} loading={false} message={message} actionError={actionError} onApprove={vendor => decide(vendor, 'Approved')} onReject={(vendor, reason) => decide(vendor, 'Rejected', reason)} onToggleStatus={toggle}/>
    </section></div>
  </div>;
}
