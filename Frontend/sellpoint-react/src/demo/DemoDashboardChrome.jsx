import React from 'react';
import { useDemo } from './DemoProvider';
import DashboardShell from '../components/DashboardShell';
import { DemoNotificationCenter } from './DemoNotificationCenter';
import DemoControls from './DemoControls';

export function DemoDashboardChrome({ role, active }) {
  const { session } = useDemo();
  return <DashboardShell
    role={role}
    active={active}
    displayName={session?.displayName || (role === 'admin' ? 'Marketplace admin' : 'Vendor workspace')}
    accountEmail={session?.email || ''}
    isDemo
    tools={<DemoNotificationCenter />}
    accountTools={<DemoControls />}
  />;
}
