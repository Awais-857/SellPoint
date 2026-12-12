import React from 'react';
import { Heart } from 'lucide-react';
export default function WishlistView({ mode = 'api', header, footer, items = [], loading = false, error = '', message = '', onRetry, onRemove, onPrimaryAction, onExplore }) {
  const isDemo = mode === 'demo';
  return <main className={isDemo ? 'demo-shop-page' : 'sp-public-page'}>
    {header}<section className={isDemo ? 'demo-shop-content' : 'sp-public-content'}>
      <p className={isDemo ? 'demo-shop-eyebrow' : 'sp-public-eyebrow'}>CUSTOMER ACCOUNT</p><h1>My wishlist</h1>
      <p className={isDemo ? 'demo-shop-muted demo-wishlist-intro' : 'sp-public-intro'}>Keep products you may want to purchase later.</p>
      {message && <p role="status" className={isDemo ? 'demo-shop-feedback' : 'sp-public-message'}>{message}</p>}
      {error && <div role="alert" className={isDemo ? 'demo-shop-error' : 'sp-public-error'}><p>{error}</p>{onRetry && <button type="button" onClick={onRetry}>Try again</button>}</div>}
      {loading ? <p role="status" className={isDemo ? 'demo-shop-loading' : undefined}>Loading wishlist...</p> :
        !items.length ? <div className={isDemo ? 'demo-shop-card demo-empty-state' : 'sp-public-empty'}><h2>Your wishlist is empty</h2><p>Save products using the heart button while browsing.</p><button className={isDemo ? 'demo-primary-button' : undefined} onClick={onExplore}>Explore products</button></div> :
        <div className={isDemo ? 'demo-wishlist-grid' : 'sp-wishlist-grid'}>{items.map(item => {
          const visible = Boolean(item.isVisible), available = Boolean(item.isAvailable);
          const hasVariants = isDemo && Array.isArray(item.variants) && item.variants.length > 0;
          return <article className={isDemo ? 'demo-shop-card demo-wishlist-card' : 'sp-public-card sp-wishlist-card'} key={item.productId}>
            {visible && item.imageUrl ? <img src={item.imageUrl} alt={item.productName} /> : isDemo ? <div className="demo-wishlist-unavailable">♡</div> : <span className="sp-public-icon"><Heart /></span>}
            <div className={isDemo ? 'demo-wishlist-info' : undefined}>
              <h2>{item.productName}</h2>
              {visible ? <p>{item.businessName}</p> : <p className={isDemo ? undefined : 'sp-wishlist-unavailable-label'}>This product is no longer publicly available.</p>}
              {available ? <strong>${(Number(item.price) * (1 - Number(item.discountPercent || 0) / 100)).toFixed(2)}</strong> : <span className={isDemo ? 'demo-wishlist-status' : 'sp-wishlist-unavailable-label'}>{visible ? (isDemo ? 'Unavailable' : 'Out of stock') : 'Unavailable'}</span>}
              <div className={isDemo ? 'demo-wishlist-actions' : 'sp-public-card-actions'}>
                {available && <button className={isDemo ? 'demo-primary-button' : undefined} onClick={() => onPrimaryAction(item)}>{hasVariants ? 'Choose options' : 'Move to cart'}</button>}
                <button type="button" className={isDemo ? 'demo-outline-button' : 'secondary'} onClick={() => onRemove(item.productId)}>Remove</button>
              </div>
            </div>
          </article>;
        })}</div>}
    </section>{footer}
  </main>;
}
