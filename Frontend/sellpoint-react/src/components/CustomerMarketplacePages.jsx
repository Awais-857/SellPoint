import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { wishlistService, WISHLIST_UPDATED_EVENT } from '../services/wishlistService';
import { addToCart } from '../services/cartHelper';
import CustomerHeader from './CustomerHeader';
import CustomerFooter from './CustomerFooter';
import './CustomerPublicPages.css';

// Backwards-compatible exports for existing store page imports.
export { default as ApiStoresPage } from '../features/stores/adapters/api/ApiStoreListing';
export { default as ApiStorePage } from '../features/stores/adapters/api/ApiStoreDetail';

function PageLayout({ children }) {
  return <main className="sp-public-page"><CustomerHeader />{children}<CustomerFooter /></main>;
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
        {item.isVisible && item.imageUrl ? <img src={item.imageUrl} alt={item.productName} /> : <span className="sp-public-icon"><Heart /></span>}
        <h2>{item.productName}</h2>
        {item.isVisible ? <><p>{item.businessName}</p>{item.isAvailable ? <strong>${(Number(item.price) * (1 - Number(item.discountPercent || 0) / 100)).toFixed(2)}</strong> : <span className="sp-wishlist-unavailable-label">Out of stock</span>}</> : <p className="sp-wishlist-unavailable-label">This product is no longer publicly available.</p>}
        <div className="sp-public-card-actions">{item.isAvailable && <button onClick={() => move(item)}>Move to cart</button>}<button className="secondary" onClick={() => remove(item.productId)}>Remove</button></div>
      </article>)}</div>}
  </section></PageLayout>;
}
