import React, { useMemo, useState } from 'react';
import { useDemo } from '../../../../../demo/DemoProvider';
import { updateAdminDispute } from '../../../../../demo/demoAdminService';
import DemoAdminPage from '../../../components/DemoAdminPage';
import AdminDisputesView from '../../views/AdminDisputesView';

export default function DemoAdminDisputes() {
  const { demoState, updateDemoState } = useDemo();
  const [message, setMessage] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const disputes = useMemo(() => demoState.disputes.map(item => ({
    ...item,
    createdDate: item.createdDate || item.createdAt,
    status: item.status === 'Open' ? 'Pending' : item.status
  })), [demoState.disputes]);
  const decide = (disputeId, action, notes) => {
    setActionLoading(true); setMessage('');
    try {
      updateDemoState(current => updateAdminDispute(current, disputeId, action, notes));
      setMessage(action === 'Refund' ? 'Simulated refund recorded in demo data.' : 'Dispute decision saved in demo data.');
      return Promise.resolve();
    } catch (error) { return Promise.reject(error); }
    finally { setActionLoading(false); }
  };
  return <DemoAdminPage active="disputes">
    <AdminDisputesView disputes={disputes} message={message} actionLoading={actionLoading} simulated onDecision={decide} />
  </DemoAdminPage>;
}
