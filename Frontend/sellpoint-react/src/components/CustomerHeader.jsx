import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Menu, Search, ShoppingCart, UserRound, X, Heart, Moon, Sun } from 'lucide-react';
import { getCart } from '../services/cartHelper';
import { wishlistService, WISHLIST_UPDATED_EVENT, DEMO_WISHLIST_UPDATED_EVENT } from '../services/wishlistService';
import { useTheme } from '../theme/ThemeProvider';
import SellPointBrand from './SellPointBrand';
import './CustomerHeader.css';

const defaultAccountLinks = [
    { label: 'My account', path: '/customer-dashboard' },
    { label: 'My orders', path: '/order-history' }
];

export default function CustomerHeader({
    demo = false,
    accountLinks = defaultAccountLinks,
    accountTools = null,
    headerTools = null,
    displayName = '',
    accountEmail = ''
}) {
    const navigate = useNavigate();
    const { theme, toggleTheme } = useTheme();
    const location = useLocation();
    const [menuOpen, setMenuOpen] = useState(false);
    const [accountOpen, setAccountOpen] = useState(false);
    const accountRef = useRef(null);
    const headerRef = useRef(null);
    const menuToggleRef = useRef(null);
    const accountTriggerRef = useRef(null);
    const [searchTerm, setSearchTerm] = useState(() => new URLSearchParams(location.search).get('search') || '');
    const [cartCount, setCartCount] = useState(0);
    const [wishlistCount, setWishlistCount] = useState(0);
    const signedIn = demo || Boolean(localStorage.getItem('token'));
    const accountName = displayName || (demo ? '' : localStorage.getItem('username') || '');
    const resolvedAccountEmail = accountEmail || (demo ? '' : localStorage.getItem('userEmail') || '');
    const accountInitials = accountName.trim().split(/\\s+/).filter(Boolean).slice(0, 2).map(part => part[0]).join('').toUpperCase();

    useEffect(() => {
        setSearchTerm(new URLSearchParams(location.search).get('search') || '');
    }, [location.search]);

    useEffect(() => {
        if (location.pathname !== '/' || location.hash !== '#market-categories') return undefined;

        const frame = window.requestAnimationFrame(() => {
            const target = document.getElementById('market-categories');
            if (!target) return;

            const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
        });

        return () => window.cancelAnimationFrame(frame);
    }, [location.pathname, location.hash]);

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

    useEffect(() => {
        if (!signedIn) {
            setWishlistCount(0);
            return undefined;
        }

        let active = true;
        const refreshWishlistCount = async () => {
            try {
                const items = await wishlistService.getItems();
                if (active) setWishlistCount(Array.isArray(items) ? items.length : 0);
            } catch {
                if (active) setWishlistCount(0);
            }
        };

        refreshWishlistCount();
        window.addEventListener(WISHLIST_UPDATED_EVENT, refreshWishlistCount);
        window.addEventListener(DEMO_WISHLIST_UPDATED_EVENT, refreshWishlistCount);
        window.addEventListener('storage', refreshWishlistCount);
        return () => {
            active = false;
            window.removeEventListener(WISHLIST_UPDATED_EVENT, refreshWishlistCount);
            window.removeEventListener(DEMO_WISHLIST_UPDATED_EVENT, refreshWishlistCount);
            window.removeEventListener('storage', refreshWishlistCount);
        };
    }, [signedIn]);

    useEffect(() => {
        if (!menuOpen && !accountOpen) return undefined;

        const closeOnOutsideClick = event => {
            if (menuOpen && headerRef.current && !headerRef.current.contains(event.target)) {
                setMenuOpen(false);
            }
            if (accountOpen && accountRef.current && !accountRef.current.contains(event.target)) {
                setAccountOpen(false);
            }
        };
        const closeOnEscape = event => {
            if (event.key !== 'Escape') return;

            event.preventDefault();
            setMenuOpen(false);
            setAccountOpen(false);

            if (accountOpen) accountTriggerRef.current?.focus();
            else if (menuOpen) menuToggleRef.current?.focus();
        };

        document.addEventListener('pointerdown', closeOnOutsideClick);
        document.addEventListener('keydown', closeOnEscape);
        return () => {
            document.removeEventListener('pointerdown', closeOnOutsideClick);
            document.removeEventListener('keydown', closeOnEscape);
        };
    }, [menuOpen, accountOpen]);

    const closeMenus = () => {
        setMenuOpen(false);
        setAccountOpen(false);
    };

    const signOut = () => {
        localStorage.clear();
        navigate('/login', { replace: true });
        closeMenus();
    };

    const go = path => {
        navigate(path);
        closeMenus();
    };

    const goToCategories = () => {
        if (location.pathname === '/') {
            const target = document.getElementById('market-categories');
            if (target) {
                const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
                target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
            }
        } else {
            navigate('/#market-categories');
        }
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
        <header className="sp-customer-header" ref={headerRef}>
            <button className="sp-customer-brand" type="button" onClick={() => go('/')} aria-label="SellPoint home">
                <SellPointBrand />
            </button>

            <button
                ref={menuToggleRef}
                className="sp-customer-menu-toggle"
                type="button"
                aria-label={menuOpen ? 'Close customer navigation' : 'Open customer navigation'}
                aria-expanded={menuOpen}
                aria-controls="sp-customer-navigation"
                onClick={() => setMenuOpen(value => !value)}
            >
                {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>

            <nav id="sp-customer-navigation" className={menuOpen ? 'sp-customer-nav is-open' : 'sp-customer-nav'} aria-label="Customer navigation">
                <div className="sp-customer-links">
                    {links.map(link => (
                        <button
                            type="button"
                            key={link.path}
                            className={isActive(link.path) ? 'active' : ''}
                            aria-current={isActive(link.path) ? 'page' : undefined}
                            onClick={() => link.path === '/#market-categories' ? goToCategories() : go(link.path)}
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
                    <button className="sp-customer-icon-action" type="button" onClick={() => go('/wishlist')} aria-label={`Wishlist, ${wishlistCount} saved items`} title="Wishlist">
                        <span className="sp-customer-action-icon">
                            <Heart size={18} strokeWidth={1.8} />
                            {wishlistCount > 0 && <small>{wishlistCount > 99 ? '99+' : wishlistCount}</small>}
                        </span>
                    </button>
                    <button className="sp-customer-icon-action" type="button" onClick={() => go('/cart')} aria-label={`Shopping cart, ${cartCount} items`} title="Cart">
                        <span className="sp-customer-action-icon">
                            <ShoppingCart size={18} strokeWidth={1.8} />
                            {cartCount > 0 && <small>{cartCount > 99 ? '99+' : cartCount}</small>}
                        </span>
                    </button>
                    <button
                        className="sp-customer-icon-action sp-customer-theme-action"
                        type="button"
                        onClick={toggleTheme}
                        aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
                        title={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
                    >
                        {theme === 'light' ? <Moon size={18} strokeWidth={1.8} /> : <Sun size={18} strokeWidth={1.8} />}
                    </button>
                    {headerTools}
                    <div className="sp-customer-account" ref={accountRef}>
                        <button
                            ref={accountTriggerRef}
                            type="button"
                            className="sp-customer-account-trigger"
                            aria-expanded={accountOpen}
                            aria-haspopup="true"
                            aria-controls="sp-customer-account-menu"
                            aria-label={accountName ? `Account menu for ${accountName}` : 'Open account menu'}
                            onClick={() => setAccountOpen(value => !value)}
                        >
                            <span className="sp-customer-account-avatar">{accountInitials || <UserRound size={17} aria-hidden="true" />}</span>
                            <span>Account</span>
                        </button>
                        {accountOpen && (
                            <div id="sp-customer-account-menu" className="sp-customer-account-menu" role="group" aria-label="Customer account menu">
                                {signedIn && (
                                    <div className="sp-customer-account-summary">
                                        <span className="sp-customer-account-avatar">{accountInitials || <UserRound size={17} aria-hidden="true" />}</span>
                                        <span><strong>{accountName || 'Your account'}</strong>{resolvedAccountEmail && <small>{resolvedAccountEmail}</small>}</span>
                                    </div>
                                )}
                                {signedIn
                                    ? <>
                                        {accountLinks.map(link => <button type="button" key={link.path} onClick={() => go(link.path)}>{link.label}</button>)}
                                        {!demo && <button type="button" onClick={signOut}>Sign out</button>}
                                    </>
                                    : <>
                                        <button type="button" onClick={() => go('/login')}>Sign in</button>
                                        <button type="button" onClick={() => go('/register')}>Create account</button>
                                    </>}
                                {accountTools && <div className="sp-customer-account-tools">{accountTools}</div>}
                            </div>
                        )}
                    </div>
                </div>
            </nav>
        </header>
    );
}
