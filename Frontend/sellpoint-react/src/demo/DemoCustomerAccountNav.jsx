import React from 'react';
import { useNavigate } from 'react-router-dom';
import './demoCustomer.css';

const links = [
  { id: 'profile', label: 'Profile', path: '/customer/profile' },
  { id: 'addresses', label: 'Addresses', path: '/customer/addresses' },
  { id: 'orders', label: 'Orders', path: '/order-history' },
  { id: 'reviews', label: 'Reviews', path: '/customer/reviews' },
  { id: 'returns', label: 'Returns', path: '/customer/returns' }
];

export default function DemoCustomerAccountNav({ active }) {
  const navigate = useNavigate();
  return (
    <aside className="demo-shop-card demo-account-nav" aria-label="Customer account navigation">
      {links.map(link => (
        <button
          key={link.id}
          type="button"
          className={active === link.id ? 'active' : ''}
          aria-current={active === link.id ? 'page' : undefined}
          onClick={() => navigate(link.path)}
        >
          {link.label}
        </button>
      ))}
    </aside>
  );
}
