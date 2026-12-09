import React from 'react';
import { Link } from 'react-router-dom';
import { IS_DEMO_MODE } from '../config/appConfig';
import './CustomerPublicPages.css';

export default function CustomerFooter({ compact = false }) {
  if (compact) return <footer className="sp-footer-compact">© {new Date().getFullYear()} SellPoint. All rights reserved.</footer>;
  return <footer className="sp-site-footer">
    <div className="sp-footer-brand"><strong>SellPoint</strong><p>A marketplace for discovering products and independent sellers.</p></div>
    <div className="sp-footer-group"><h2>Shop</h2><Link to="/products">Browse Products</Link><Link to="/#market-categories">Categories</Link><Link to="/stores">Stores</Link></div>
    <div className="sp-footer-group"><h2>My Account</h2><Link to={IS_DEMO_MODE ? '/customer/profile' : '/customer-dashboard'}>My Account</Link><Link to="/order-history">My Orders</Link><Link to="/wishlist">Wishlist</Link><Link to="/cart">Shopping Cart</Link></div>
    <div className="sp-footer-group"><h2>Customer Support</h2><Link to="/support">Help Centre</Link><Link to="/contact">Contact Us</Link></div>
    <div className="sp-footer-group"><h2>About SellPoint</h2><Link to="/about">About Us</Link><Link to="/privacy">Privacy Policy</Link><Link to="/terms">Terms &amp; Conditions</Link></div>
    <div className="sp-footer-copyright">© {new Date().getFullYear()} SellPoint. All rights reserved.</div>
  </footer>;
}