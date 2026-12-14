import React from 'react';
import { ArrowRight, Store } from 'lucide-react';
import CustomerPageLayout from '../../../components/CustomerPageLayout';
import CustomerFooter from '../../../components/CustomerFooter';
import './StoreViews.css';

export default function StoreListingView({
  mode = 'api', header, footer = <CustomerFooter />, stores = [],
  loading = false, error = '', search = '', onSearchChange, onVisitStore
}) {
  const isDemo = mode === 'demo';
  return (
    <CustomerPageLayout header={header} footer={footer}>
      <section className={isDemo ? 'demo-store-content' : 'sp-public-content'}>
        <p className={isDemo ? 'demo-store-eyebrow' : 'sp-public-eyebrow'}>
          {isDemo ? 'SELLPOINT MARKETPLACE' : 'SELLER COMMUNITY'}
        </p>
        <h1>{isDemo ? 'Discover our stores' : 'Discover stores'}</h1>
        <p className={isDemo ? 'demo-store-muted' : 'sp-public-intro'}>
          Explore marketplace sellers and browse the products they offer.
        </p>
        {isDemo && (
          <label className="demo-store-search">
            <span className="demo-store-search-label">Search Stores</span>
            <input value={search} onChange={event => onSearchChange?.(event.target.value)}
              placeholder="Search by store name or location..." />
          </label>
        )}
        {loading ? <p>Loading stores...</p> : error ? <p role="alert">{error}</p> : stores.length ? (
          <div className={isDemo ? 'demo-store-grid' : 'sp-store-grid'}>
            {stores.map(store => (
              <article className={isDemo ? 'demo-store-card' : 'sp-public-card'} key={store.vendorId ?? store.storeId}>
                {isDemo ? (
                  <>
                    <div className="demo-store-card-banner">
                      {store.bannerUrl ? <img src={store.bannerUrl} alt="" /> : <span>🏪</span>}
                    </div>
                    <div className="demo-store-card-main">
                      <div className="demo-store-logo">
                        {store.logoUrl ? <img src={store.logoUrl} alt="" /> : '🏬'}
                      </div>
                      <h2>{store.businessName}</h2>
                      <p>{store.tagline || store.city || 'SellPoint marketplace seller'}</p>
                      <div className="demo-store-card-stats">
                        <span>{store.publicProductCount} products</span>
                        <span>{store.averageRating ? '★ ' + store.averageRating + ' (' + store.publicReviewCount + ')' : 'No ratings yet'}</span>
                      </div>
                      <button className="demo-store-primary" onClick={() => onVisitStore(store.vendorId)}>Visit store</button>
                    </div>
                  </>
                ) : (
                  <>
                    <span className="sp-public-icon"><Store /></span>
                    <h2>{store.storeName}</h2>
                    <p>{store.description || 'Explore products from this SellPoint store.'}</p>
                    <small>{store.productCount} products</small>
                    <button onClick={() => onVisitStore(store.storeId)}>Visit store <ArrowRight size={15} /></button>
                  </>
                )}
              </article>
            ))}
          </div>
        ) : (
          <div className={isDemo ? 'demo-store-empty' : 'sp-public-empty'}>
            {isDemo ? 'No stores match your search.' : <>
              <h2>No stores are available yet</h2>
              <p>Approved stores with active products will appear here.</p>
            </>}
          </div>
        )}
      </section>
    </CustomerPageLayout>
  );
}
