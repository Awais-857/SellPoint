import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowRight, Heart, Store } from 'lucide-react';
import api from '../services/api';
import { storeService } from '../services/storeService';
import { wishlistService, WISHLIST_UPDATED_EVENT } from '../services/wishlistService';
import { catalogService } from '../services/catalogService';
import { addToCart } from '../services/cartHelper';
import CustomerHeader from './CustomerHeader';
import CustomerFooter from './CustomerFooter';
import ProductCard from './ProductCard';
import './CustomerPublicPages.css';

function PageLayout({ children }) {
  return <main className="sp-public-page"><CustomerHeader />{children}<CustomerFooter /></main>;
}

export function ApiStoresPage() {
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  useEffect(() => {
    let active = true;
    storeService.getStores().then(data => { if (active) setStores(data || []); })
      .catch(() => { if (active) setError('Stores could not be loaded. Please try again.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);
  return <PageLayout><section className="sp-public-content">
    <p className="sp-public-eyebrow">SELLER COMMUNITY</p><h1>Discover stores</h1>
    <p className="sp-public-intro">Explore marketplace sellers and browse the products they offer.</p>
    {loading ? <p>Loading stores...</p> : error ? <p role="alert">{error}</p> : stores.length ?
      <div className="sp-store-grid">{stores.map(store => <article className="sp-public-card" key={store.storeId}>
        <span className="sp-public-icon"><Store /></span><h2>{store.storeName}</h2>
        <p>{store.description || 'Explore products from this SellPoint store.'}</p>
        <small>{store.productCount} products</small>
        <button onClick={() => navigate('/store/' + store.storeId)}>Visit store <ArrowRight size={15} /></button>
      </article>)}</div> :
      <div className="sp-public-empty"><h2>No stores are available yet</h2><p>Approved stores with active products will appear here.</p></div>}
  </section></PageLayout>;
}

export function ApiStorePage() {
  const { vendorId } = useParams();
  const navigate = useNavigate();
  const [store, setStore] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    Promise.all([storeService.getStore(vendorId), catalogService.listProducts({ vendorId: Number(vendorId), pageNumber: 1, pageSize: 48, sortBy: 'CreatedDate', sortOrder: 'DESC' })])
      .then(([storeData, productData]) => {
        if (!storeData) throw new Error('This store is not available.');
        if (active) { setStore(storeData); setProducts(productData.products || []); }
      }).catch(e => { if (active) setError(e.message || 'This store could not be loaded.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [vendorId]);
  const add = async product => {
    try { await addToCart(product, 1); window.alert(product.productName + ' added to cart.'); }
    catch (e) { window.alert(e.message || 'Unable to add this product.'); }
  };
  return <PageLayout><section className="sp-public-content">
    {loading ? <p>Loading store...</p> : error ? <div className="sp-public-empty"><h1>Store unavailable</h1><p>{error}</p><button onClick={() => navigate('/stores')}>Browse stores</button></div> :
      <><p className="sp-public-eyebrow">SELLPOINT STORE</p><h1>{store.storeName}</h1>
        <p className="sp-public-intro">{store.description || 'Explore products from this marketplace store.'}</p>
        <div className="sp-public-section-heading"><h2>Products</h2><span>{products.length} shown</span></div>
        {products.length ? <div className="sp-public-products">{products.map(product => <ProductCard key={product.productId} product={product} onAddToCart={add} />)}</div> :
          <div className="sp-public-empty"><p>This store has no active products at the moment.</p></div>}</>}
  </section></PageLayout>;
}

export function ApiWishlistButton({ product }) {
  const navigate = useNavigate();
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const signedIn = Boolean(localStorage.getItem('token')) && localStorage.getItem('userType') === 'Customer';
  useEffect(() => {
    let active = true;
    if (signedIn) wishlistService.isSaved(product.productId).then(value => { if (active) setSaved(value); }).catch(() => {});
    const refresh = () => { if (signedIn) wishlistService.isSaved(product.productId).then(value => { if (active) setSaved(value); }).catch(() => {}); };
    window.addEventListener(WISHLIST_UPDATED_EVENT, refresh);
    return () => { active = false; window.removeEventListener(WISHLIST_UPDATED_EVENT, refresh); };
  }, [product.productId, signedIn]);
  const toggle = async event => {
    event.stopPropagation();
    if (!signedIn) { navigate('/login'); return; }
    if (busy) return;
    setBusy(true);
    try { await wishlistService.toggle(product.productId, saved); setSaved(!saved); }
    catch (e) { window.alert(e.response?.data?.message || 'Unable to update your wishlist.'); }
    finally { setBusy(false); }
  };
  return <button type="button" className={'sp-wishlist-button' + (saved ? ' is-saved' : '')} aria-label={saved ? 'Remove from wishlist' : 'Add to wishlist'} aria-pressed={saved} disabled={busy} onClick={toggle}><Heart size={18} fill={saved ? 'currentColor' : 'none'} /></button>;
}

export function ApiWishlistPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const navigate = useNavigate();
  const refresh = async () => {
    try { setItems(await wishlistService.getItems()); }
    catch (e) { setError(e.response?.data?.message || 'Your wishlist could not be loaded.'); }
    finally { setLoading(false); }
  };
  useEffect(() => {
    refresh();
    window.addEventListener(WISHLIST_UPDATED_EVENT, refresh);
    return () => window.removeEventListener(WISHLIST_UPDATED_EVENT, refresh);
  }, []);
  const remove = async id => {
    try { await wishlistService.remove(id); setItems(current => current.filter(item => Number(item.productId) !== Number(id))); setMessage('Product removed from your wishlist.'); }
    catch (e) { setError(e.response?.data?.message || 'Unable to remove this product.'); }
  };
  const move = async product => {
    try { await addToCart(product, 1); await remove(product.productId); setMessage('Product moved to your cart.'); }
    catch (e) { setError(e.message || 'Unable to add this product to your cart.'); }
  };
  return <PageLayout><section className="sp-public-content">
    <p className="sp-public-eyebrow">CUSTOMER ACCOUNT</p><h1>My wishlist</h1>
    <p className="sp-public-intro">Keep products you may want to purchase later.</p>
    {message && <p role="status" className="sp-public-message">{message}</p>}
    {error && <p role="alert" className="sp-public-error">{error}</p>}
    {loading ? <p>Loading wishlist...</p> : !items.length ?
      <div className="sp-public-empty"><h2>Your wishlist is empty</h2><p>Save products using the heart button while browsing.</p><button onClick={() => navigate('/products')}>Explore products</button></div> :
      <div className="sp-wishlist-grid">{items.map(item => <article className="sp-public-card sp-wishlist-card" key={item.productId}>
        {item.imageUrl ? <img src={item.imageUrl} alt={item.productName} /> : <span className="sp-public-icon"><Heart /></span>}
        <h2>{item.productName}</h2><p>{item.businessName}</p>
        <strong>${(Number(item.price) * (1 - Number(item.discountPercent || 0) / 100)).toFixed(2)}</strong>
        <div className="sp-public-card-actions">{Number(item.stockQuantity) > 0 && <button onClick={() => move(item)}>Move to cart</button>}<button className="secondary" onClick={() => remove(item.productId)}>Remove</button></div>
      </article>)}</div>}
  </section></PageLayout>;
}
