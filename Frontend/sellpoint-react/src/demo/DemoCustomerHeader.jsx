import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Heart, Menu, Moon, ShoppingCart, Sun, UserRound, X } from 'lucide-react';
import { useTheme } from '../theme/ThemeProvider';
import { DemoNotificationCenter } from './DemoNotificationCenter';
import DemoControls from './DemoControls';
import './DemoCustomerHeader.css';

const links = [
  { label: 'Home', path: '/' },
  { label: 'Shop', path: '/products' },
  { label: 'Categories', path: '/#market-categories' },
  { label: 'Stores', path: '/stores' }
];

const accountLinks = [
  { label: 'My account', path: '/customer/profile' },
  { label: 'My addresses', path: '/customer/addresses' },
  { label: 'My orders', path: '/order-history' },
  { label: 'My reviews', path: '/customer/reviews' },
  { label: 'Returns', path: '/customer/returns' }
];

export default function DemoCustomerHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();

  const go = path => {
    navigate(path);
    setMenuOpen(false);
    setAccountOpen(false);
  };

  return (
    <header className="demo-shop-header demo-customer-header">
      <button className="demo-shop-brand" onClick={() => go('/')} aria-label="SellPoint home">SellPoint <span>DEMO</span></button>
      <button className="demo-customer-menu-toggle" type="button" aria-label={menuOpen ? 'Close customer navigation' : 'Open customer navigation'} aria-expanded={menuOpen} onClick={() => setMenuOpen(value => !value)}>
        {menuOpen ? <X size={20}/> : <Menu size={20}/>}
      </button>
      <nav className={menuOpen ? 'is-open' : ''} aria-label="Customer navigation">
        {links.map(item => {
          const active = location.pathname === item.path || (item.path === '/#market-categories' && location.pathname === '/')
            || (item.path === '/products' && location.pathname.startsWith('/product/'));
          return <button key={item.path} className={active ? 'active' : ''} aria-current={active ? 'page' : undefined} onClick={() => go(item.path)}>{item.label}</button>;
        })}
        <div className="demo-customer-quick-actions">
          <button type="button" onClick={() => go('/wishlist')} aria-label="Wishlist" title="Wishlist"><Heart size={18}/><span>Wishlist</span></button>
          <button type="button" onClick={() => go('/cart')} aria-label="Shopping cart" title="Shopping cart"><ShoppingCart size={18}/><span>Cart</span></button>
        </div>
        <div className="demo-customer-account">
          <button type="button" className="demo-customer-account-trigger" aria-expanded={accountOpen} aria-haspopup="true" onClick={() => setAccountOpen(value => !value)}>
            <UserRound size={17}/><span>Account</span>
          </button>
          {accountOpen && <div className="demo-customer-account-menu" aria-label="Customer account menu">
            {accountLinks.map(item => <button type="button" key={item.path} onClick={() => go(item.path)}>{item.label}</button>)}
            <div className="demo-customer-account-tools">
              <DemoNotificationCenter />
              <button className="demo-customer-icon-action" type="button" onClick={toggleTheme} aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`} title={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}>
                {theme === 'light' ? <Moon size={17}/> : <Sun size={17}/>}<span>Theme</span>
              </button>
              <DemoControls />
            </div>
          </div>}
        </div>
      </nav>
    </header>
  );
}
