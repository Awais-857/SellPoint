import React from 'react';
import { useNavigate } from 'react-router-dom';
import styles from './CustomerAccountNav.module.css';

const links = [
  { id: 'profile', label: 'Profile', path: '/customer/profile' },
  { id: 'addresses', label: 'Addresses', path: '/customer/addresses' },
  { id: 'orders', label: 'Orders', path: '/order-history' },
  { id: 'reviews', label: 'Reviews', path: '/customer/reviews' },
  { id: 'returns', label: 'Returns', path: '/customer/returns' }
];

export default function CustomerAccountNav({ active, items = links }) {
  const navigate = useNavigate();

  return (
    <aside className={styles.nav} aria-label="Customer account navigation">
      {items.map(link => (
        <button
          key={link.id}
          type="button"
          className={active === link.id ? styles.active : ''}
          aria-current={active === link.id ? 'page' : undefined}
          onClick={() => navigate(link.path)}
        >
          {link.label}
        </button>
      ))}
    </aside>
  );
}
