import React from 'react';
import CustomerPageLayout from '../../../components/CustomerPageLayout';
import CustomerFooter from '../../../components/CustomerFooter';
import ProductCard from '../../../components/ProductCard';
import './StoreViews.css';

export default function StoreDetailView({
  mode = 'api', header, footer = <CustomerFooter />, store, products = [],
  result, reviews = [], loading = false, error = '', onBrowseStores, onAddToCart,
  search = '', category = '', sort = 'newest', onSearchChange, onCategoryChange,
  onSortChange, page = 1, onPageChange
}) {
  const isDemo = mode === 'demo';
  const contentClass = isDemo ? 'demo-store-content' : 'sp-public-content';
  return (
    <CustomerPageLayout header={header} footer={footer}>
      <section className={contentClass}>
        {loading ? <p>Loading store...</p> : error || !store ? (
          <div className={isDemo ? 'demo-store-empty' : 'sp-public-empty'}>
            <h1>Store unavailable</h1>
            <p>{error || (isDemo
              ? 'This store is not public. Only approved and active vendors can have a public store.'
              : 'This store is not available.')}</p>
            <button className={isDemo ? 'demo-store-primary' : undefined} onClick={onBrowseStores}>Browse stores</button>
          </div>
        ) : isDemo ? (
          <>
            <div className="demo-store-hero">
              {store.bannerUrl && <img className="demo-store-banner" src={store.bannerUrl} alt="" onError={event => { event.currentTarget.style.display = 'none'; }} />}
              <div className="demo-store-identity">
                <div className="demo-store-logo large">
                  {store.logoUrl ? <img src={store.logoUrl} alt={store.businessName + ' logo'} onError={event => { event.currentTarget.style.display = 'none'; }} /> : '🏬'}
                </div>
                <div>
                  <p className="demo-store-eyebrow">APPROVED SELLPOINT STORE</p>
                  <h1>{store.businessName}</h1>
                  <p>{store.tagline || 'Welcome to our store'}</p>
                  <div className="demo-store-card-stats">
                    <span>{store.publicProductCount} products</span>
                    <span>{store.averageRating ? '★ ' + store.averageRating + ' average · ' + store.publicReviewCount + ' reviews' : 'No ratings yet'}</span>
                    {store.city && <span>{store.city}{store.country ? ', ' + store.country : ''}</span>}
                  </div>
                </div>
              </div>
            </div>
            {store.description && <section className="demo-store-about"><h2>About this store</h2><p>{store.description}</p></section>}
            {(store.publicEmail || store.publicPhone) && (
              <section className="demo-store-contact">
                <h2>Contact</h2>
                {store.publicEmail && <p>Email: <a href={'mailto:' + store.publicEmail}>{store.publicEmail}</a></p>}
                {store.publicPhone && <p>Phone: {store.publicPhone}</p>}
              </section>
            )}
            <section className="demo-store-products">
              <div className="demo-store-section-heading">
                <div><h2>Store products</h2><p>{result.totalCount} approved listings</p></div>
                <div className="demo-store-controls">
                  <input aria-label="Search this store" placeholder="Search this store..." value={search}
                    onChange={event => onSearchChange(event.target.value)} />
                  <select aria-label="Filter by category" value={category}
                    onChange={event => onCategoryChange(event.target.value)}>
                    <option value="">All categories</option>
                    {result.categories.map(item => <option key={item.categoryId} value={item.categoryId}>{item.categoryName}</option>)}
                  </select>
                  <select aria-label="Sort store products" value={sort}
                    onChange={event => onSortChange(event.target.value)}>
                    <option value="newest">Newest</option><option value="price-low">Price: low to high</option>
                    <option value="price-high">Price: high to low</option><option value="name">Name: A to Z</option>
                  </select>
                </div>
              </div>
              {products.length ? <div className="demo-store-product-grid">
                {products.map(product => <ProductCard key={product.productId} product={product} onAddToCart={onAddToCart} />)}
              </div> : <div className="demo-store-empty">No products match these filters.</div>}
              {result.totalPages > 1 && (
                <div className="demo-store-pagination">
                  <button disabled={page <= 1} onClick={() => onPageChange(page - 1)}>Previous</button>
                  <span>Page {page} of {result.totalPages}</span>
                  <button disabled={page >= result.totalPages} onClick={() => onPageChange(page + 1)}>Next</button>
                </div>
              )}
            </section>
            <section className="demo-store-reviews">
              <h2>Customer reviews</h2>
              {reviews.length ? <div className="demo-store-review-list">
                {reviews.map(review => <article key={review.reviewId}>
                  <div><strong>{review.customerName}</strong><span>{'★'.repeat(Number(review.rating))}{'☆'.repeat(5 - Number(review.rating))}</span></div>
                  <small>{review.productName} · {new Date(review.createdAt).toLocaleDateString()}</small>
                  <p>{review.comment || 'No written comment.'}</p>
                  {review.vendorResponse && <blockquote><strong>Response from {review.vendorResponse.vendorName || store.businessName}</strong><p>{review.vendorResponse.comment}</p></blockquote>}
                </article>)}
              </div> : <p className="demo-store-muted">This store has no approved reviews yet.</p>}
            </section>
          </>
        ) : (
          <>
            <p className="sp-public-eyebrow">SELLPOINT STORE</p>
            <h1>{store.storeName}</h1>
            <p className="sp-public-intro">{store.description || 'Explore products from this marketplace store.'}</p>
            <div className="sp-public-section-heading"><h2>Products</h2><span>{products.length} shown</span></div>
            {products.length ? <div className="sp-public-products">
              {products.map(product => <ProductCard key={product.productId} product={product} onAddToCart={onAddToCart} />)}
            </div> : <div className="sp-public-empty"><p>This store has no active products at the moment.</p></div>}
          </>
        )}
      </section>
    </CustomerPageLayout>
  );
}
