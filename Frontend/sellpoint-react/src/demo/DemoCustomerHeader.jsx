import React from 'react';
import CustomerHeader from '../components/CustomerHeader';
import { DemoNotificationCenter } from './DemoNotificationCenter';
import DemoControls from './DemoControls';

const accountLinks = [
    { label: 'Overview', path: '/customer-dashboard' },
    { label: 'My account', path: '/customer/profile' },
    { label: 'My addresses', path: '/customer/addresses' },
    { label: 'My orders', path: '/order-history' },
    { label: 'My reviews', path: '/customer/reviews' },
    { label: 'Returns', path: '/customer/returns' }
];

export default function DemoCustomerHeader() {
    return (
        <CustomerHeader
            demo
            accountLinks={accountLinks}
            headerTools={<><DemoNotificationCenter /><DemoControls /></>}
        />
    );
}
