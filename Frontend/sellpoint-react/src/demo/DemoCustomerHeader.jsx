import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../theme/ThemeProvider';
import CustomerHeader from '../components/CustomerHeader';
import { DemoNotificationCenter } from './DemoNotificationCenter';
import DemoControls from './DemoControls';

const accountLinks = [
    { label: 'My account', path: '/customer/profile' },
    { label: 'My addresses', path: '/customer/addresses' },
    { label: 'My orders', path: '/order-history' },
    { label: 'My reviews', path: '/customer/reviews' },
    { label: 'Returns', path: '/customer/returns' }
];

export default function DemoCustomerHeader() {
    const { theme, toggleTheme } = useTheme();

    const accountTools = (
        <>
            <DemoNotificationCenter />
            <button
                className="demo-customer-icon-action"
                type="button"
                onClick={toggleTheme}
                aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
                title={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
            >
                {theme === 'light' ? <Moon size={17} /> : <Sun size={17} />}<span>Theme</span>
            </button>
            <DemoControls />
        </>
    );

    return <CustomerHeader demo accountLinks={accountLinks} accountTools={accountTools} />;
}
