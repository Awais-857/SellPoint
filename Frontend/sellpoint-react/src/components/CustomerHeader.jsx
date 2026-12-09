import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Menu, Search, ShoppingCart, UserRound, X, Heart, Moon, Sun } from 'lucide-react';
import { getCart } from '../services/cartHelper';
import { useTheme } from '../theme/ThemeProvider';
import './CustomerHeader.css';

const defaultAccountLinks = [
    { label: 'My account', path: '/customer-dashboard' },
    { label: 'My orders', path: '/order-history' }
];

export default function CustomerHeader({
    demo = false,
    accountLinks = defaultAccountLinks,
    accountTools = null
}) {
    const navigate = useNavigate();
    const { theme, toggleTheme } = useTheme();
    const location = useLocation();
    const [menuOpen, setMenuOpen] = useState(false);
    const [accountOpen, setAccountOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState(() => new URLSearchParams(location.search).get('search') || '');
    const [cartCount, setCartCount] = useState(0);
    const signedIn = demo || Boolean(localStorage.getItem('token'));

    useEffect(() => {
        setSearchTerm(new URLSearchParams(location.search).get('search') || '');
    }, [location.search]);

    useEffect(() => {
        let active = true;
        const refreshCartCount = async () => {
            try {
                const items = await getCart();
                if (active) setCartCount(items.reduce((total, item) => total + Number(item.quantity || 0), 0));
            } catch {
                if (active) setCartCount(0);
            }
        };

        refreshCartCount();
        window.addEventListener('cartUpdated', refreshCartCount);
        window.addEventListener('storage', refreshCartCount);
        return () => {
            active = false;
            window.removeEventListener('cartUpdated', refreshCartCount);
            window.removeEventListener('storage', refreshCartCount);
        };
    }, []);

    const closeMenus = () => {
        setMenuOpen(false);
        setAccountOpen(false);
    };

    const go = path => {
        navigate(path);
        closeMenus();
    };

    const submitSearch = event => {
        event.preventDefault();
        const term = searchTerm.trim();
        navigate(term ? '/products?search=' + encodeURIComponent(term) : '/products');
        closeMenus();
    };

    const links = [
        { label: 'Home', path: '/' },
        { label: 'Shop', path: '/products' },
        { label: 'Categories', path: '/#market-categories' },
        { label: 'Stores', path: '/stores' }
    ];

    const isActive = path => path === '/'
        ? location.pathname === '/'
        : path === '/products'
            ? location.pathname === '/products' || location.pathname.startsWith('/product/')
            : path === '/#market-categories'
                ? location.pathname === '/' && location.hash === '#market-categories'
                : location.pathname === path;

    return (
        <header className="sp-customer-header">
            <button className="sp-customer-brand" type="button" onClick={() => go('/')} aria-label="SellPoint home">
                SellPoint
            </button>

            <button
                className="sp-customer-menu-toggle"
                type="button"
                aria-label={menuOpen ? 'Close customer navigation' : 'Open customer navigation'}
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen(value => !value)}
            >
                {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>

            <nav className={menuOpen ? 'sp-customer-nav is-open' : 'sp-customer-nav'} aria-label="Customer navigation">
                <div className="sp-customer-links">
                    {links.map(link => (
                        <button
                            type="button"
                            key={link.path}
                            className={isActive(link.path) ? 'active' : ''}
                            aria-current={isActive(link.path) ? 'page' : undefined}
                            onClick={() => go(link.path)}
                        >
                            {link.label}
                        </button>
                    ))}
                </div>

                <form className="sp-customer-search" onSubmit={submitSearch} role="search">
                    <Search size={17} aria-hidden="true" />
                    <input
                        aria-label="Search products"
                        placeholder="Search products..."
                        value={searchTerm}
                        onChange={event => setSearchTerm(event.target.value)}
                    />
                    <button type="submit">Search</button>
                </form>

                <div className="sp-customer-actions">
                    <button type="button" onClick={() => go('/wishlist')} aria-label="Wishlist" title="Wishlist">
                        <Heart size={18} /><span>Wishlist</span>
                    </button>
                    <button type="button" onClick={() => go('/cart')} aria-label={`Shopping cart, ${cartCount} items`}>
                        <span className="sp-customer-cart-icon"><ShoppingCart size={18} />{cartCount > 0 && <small>{cartCount > 99 ? '99+' : cartCount}</small>}</span>
                        <span>Cart</span>
                    </button>
                    <div className="sp-customer-account">
                        <button
                            type="button"
                            className="sp-customer-account-trigger"
                            aria-expanded={accountOpen}
                            aria-haspopup="true"
                            onClick={() => setAccountOpen(value => !value)}
                        >
                            <UserRound size={17} /><span>Account</span>
                        </button>
                        {accountOpen && (
                            <div className="sp-customer-account-menu" aria-label="Customer account menu">
                                {signedIn
                                    ? accountLinks.map(link => <button type="button" key={link.path} onClick={() => go(link.path)}>{link.label}</button>)
                                    : <>
                                        <button type="button" onClick={() => go('/login')}>Sign in</button>
                                        <button type="button" onClick={() => go('/register')}>Create account</button>
                                    </>}
                                <div className="sp-customer-account-tools">
                                    <button
                                        className="sp-customer-theme-action"
                                        type="button"
                                        onClick={toggleTheme}
                                        aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
                                        title={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
                                    >
                                        {theme === 'light' ? <Moon size={17} /> : <Sun size={17} />}
                                        <span>Theme</span>
                                    </button>
                                    {accountTools}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </nav>
        </header>
    );
}
