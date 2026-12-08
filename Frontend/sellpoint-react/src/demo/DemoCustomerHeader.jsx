import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { useDemo } from './DemoProvider';
import { useTheme } from '../theme/ThemeProvider';
import { DemoNotificationCenter } from './DemoNotificationCenter';
import DemoControls from './DemoControls';
import './DemoCustomerHeader.css';

const links = [
  { label: 'Shop', path: '/products' },
  { label: 'Stores', path: '/stores' },
  { label: 'Cart', path: '/cart' },
  { label: 'Wishlist', path: '/wishlist' },
  { label: 'My orders', path: '/order-history' },
  { label: 'My reviews', path: '/customer/reviews' },
  { label: 'Returns', path: '/customer/returns' },
  { label: 'My account', path: '/customer/profile' }
];

export default function DemoCustomerHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const { theme, toggleTheme } = useTheme();

  const go = path => {
    navigate(path);
    setMenuOpen(false);
  };

  return (
    <header className="demo-shop-header demo-customer-header">
      <button className="demo-shop-brand" onClick={() => go('/products')} aria-label="SellPoint home">SellPoint <span>DEMO</span></button>
      <button className="demo-customer-menu-toggle" type="button" aria-label={menuOpen ? 'Close customer navigation' : 'Open customer navigation'} aria-expanded={menuOpen} onClick={() => setMenuOpen(value => !value)}>
        {menuOpen ? <X size={20}/> : <Menu size={20}/>}
      </button>
      <nav className={menuOpen ? 'is-open' : ''} aria-label="Customer navigation">
        {links.map(item => <button key={item.path} className={location.pathname === item.path ? 'active' : ''} aria-current={location.pathname === item.path ? 'page' : undefined} onClick={() => go(item.path)}>{item.label}</button>)}
        <DemoNotificationCenter />
        <button className="demo-customer-icon-action" type="button" onClick={toggleTheme} aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme'} title={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}>
          {theme === 'light' ? <Moon size={17}/> : <Sun size={17}/>}
        </button>
        <DemoControls />
      </nav>
    </header>
  );
}
