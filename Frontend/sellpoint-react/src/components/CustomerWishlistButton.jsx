import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { wishlistService, WISHLIST_UPDATED_EVENT } from '../services/wishlistService';

export default function ApiWishlistButton({ product }) {
  const navigate = useNavigate();
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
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
    setError('');
    if (busy) return;
    setBusy(true);
    try { await wishlistService.toggle(product.productId, saved); setSaved(!saved); }
    catch (error) { setError(error.response?.data?.message || 'Unable to update your wishlist.'); }
    finally { setBusy(false); }
  };
  return <span className="sp-wishlist-control"><button type="button" className={'sp-wishlist-button' + (saved ? ' is-saved' : '')} aria-label={saved ? 'Remove from wishlist' : 'Add to wishlist'} aria-pressed={saved} disabled={busy} onClick={toggle}><Heart size={18} fill={saved ? 'currentColor' : 'none'} /></button>{error && <span className="sp-wishlist-error" role="alert">{error}</span>}</span>;
}
