import React, { useEffect, useState } from 'react';
import { useDemo } from './DemoProvider';
import { DEMO_WISHLIST_UPDATED_EVENT, getDemoWishlistIds, toggleDemoWishlistItem } from './demoWishlistService';

// The wishlist button remains here for backwards compatibility with existing product cards.
export function DemoWishlistButton({ product }) {
  const [saved, setSaved] = useState(() => getDemoWishlistIds().includes(Number(product.productId)));
  useEffect(() => {
    const refresh = () => setSaved(getDemoWishlistIds().includes(Number(product.productId)));
    window.addEventListener(DEMO_WISHLIST_UPDATED_EVENT, refresh);
    return () => window.removeEventListener(DEMO_WISHLIST_UPDATED_EVENT, refresh);
  }, [product.productId]);
  const toggle = event => { event.stopPropagation(); toggleDemoWishlistItem(product.productId); };
  return <button type="button" className={'demo-wishlist-toggle' + (saved ? ' saved' : '')}
    aria-label={saved ? 'Remove from wishlist' : 'Add to wishlist'} aria-pressed={saved} onClick={toggle}>{saved ? '♥' : '♡'}</button>;
}

export { default as DemoWishlistPage } from '../features/wishlist/adapters/demo/DemoWishlist';
