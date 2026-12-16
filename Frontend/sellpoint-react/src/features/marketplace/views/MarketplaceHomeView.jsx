import React, { useState } from 'react';
import { ArrowRight, BookOpen, BriefcaseBusiness, Dumbbell, Gamepad2, Home as HomeIcon, Monitor, Search, Shirt, Sparkles, Store } from 'lucide-react';
import ProductCard from '../../../components/ProductCard';
import './MarketplaceHomeView.css';

const categoryIcons = {
  Electronics: Monitor,
  'Home & Kitchen': HomeIcon,
  Fashion: Shirt,
  'Sports & Outdoors': Dumbbell,
  'Beauty & Personal Care': Sparkles,
  'Books & Stationery': BookOpen,
  Gaming: Gamepad2,
  Office: BriefcaseBusiness
};

function CategoryImage({ imageUrl, Icon }) {
  const [imageFailed, setImageFailed] = React.useState(false);
  const showImage = Boolean(imageUrl) && !imageFailed;

  return (
    <span className="market-category-image">
      {showImage
        ? <img src={imageUrl} alt="" onError={() => setImageFailed(true)} />
        : <Icon aria-hidden="true" />}
    </span>
  );
}

function SectionHeading({ eyebrow, title, description, actionLabel, onAction }) {
  return (
    <div className="market-heading">
      <div>
        <small>{eyebrow}</small>
        <h2>{title}</h2>
        <p>{description}</p>
      </div>
      {actionLabel && <button type="button" onClick={onAction}>{actionLabel} <ArrowRight size={15} /></button>}
    </div>
  );
}

function StoreSection({ stores, onNavigate }) {
  if (!stores.length) return null;
  return (
    <section className="market-section">
      <SectionHeading
        eyebrow="SELLER COMMUNITY"
        title="Meet our stores"
        description="Discover independent sellers and explore their collections."
        actionLabel="View all stores"
        onAction={() => onNavigate('/stores')}
      />
      <div className="market-stores">
        {stores.map(store => (
          <article key={store.id}>
            <span className="market-store-icon"><Store className="market-store-fallback" />{store.logoUrl && <img src={store.logoUrl} alt="" onError={event => { event.currentTarget.style.display = 'none'; }} />}</span>
            <div>
              <strong>{store.name}</strong>
              <p>{store.description || 'SellPoint seller'}</p>
              <small>{store.productCount} available products</small>
            </div>
            <button type="button" aria-label={'Visit ' + store.name} onClick={() => onNavigate('/store/' + store.id)}>
              <ArrowRight />
            </button>
          </article>
        ))}
      </div>
    </section>
  );
}

function formatPromotionDate(value) {
  if (!value) return '';
  const date = new Date(`${String(value).slice(0, 10)}T00:00:00`);
  return Number.isNaN(date.getTime())
    ? ''
    : date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

function PromotionSection({ promotions, onCopyCouponCode }) {
  const [copiedCouponId, setCopiedCouponId] = useState(null);
  const [copyErrorId, setCopyErrorId] = useState(null);

  if (!promotions.length) return null;

  const copyCode = async coupon => {
    try {
      await onCopyCouponCode(coupon.code);
      setCopiedCouponId(coupon.couponId);
      setCopyErrorId(null);
    } catch {
      setCopiedCouponId(null);
      setCopyErrorId(coupon.couponId);
    }
  };

  return (
    <section className="market-section market-promotions">
      <SectionHeading
        eyebrow="SPECIAL OFFERS"
        title="Save on your next order"
        description="Copy a code and apply it during Demo checkout."
      />
      <div className="market-promotion-list">
        {promotions.map(coupon => {
          const expiryDate = formatPromotionDate(coupon.expiresAt);
          return (
            <article key={coupon.couponId}>
              <div className="market-promotion-main">
                <strong className="market-promotion-value">
                  {coupon.discountType === 'percentage'
                    ? `${coupon.discountValue}% off`
                    : `$${Number(coupon.discountValue).toFixed(2)} off`}
                </strong>
                <div className="market-promotion-code">
                  <span>CODE</span>
                  <code>{coupon.code}</code>
                  <button type="button" onClick={() => copyCode(coupon)}>
                    {copiedCouponId === coupon.couponId ? 'Copied' : 'Copy code'}
                  </button>
                </div>
                <p className="market-promotion-meta">
                  {Number(coupon.minimumSubtotal) > 0
                    ? `Minimum order $${Number(coupon.minimumSubtotal).toFixed(2)}`
                    : 'No minimum order'}
                  {expiryDate && <span>Valid through {expiryDate}</span>}
                </p>
                {copyErrorId === coupon.couponId && (
                  <small className="market-promotion-copy-error" role="status">
                    Copy was unavailable. You can select the code above.
                  </small>
                )}
              </div>
              <span className="market-promotion-badge">Available offer</span>
            </article>
          );
        })}
      </div>
    </section>
  );
}

/**
 * Mode-independent marketplace homepage presentation.
 * Data access, mode selection and user actions are supplied by the adapters.
 */
export default function MarketplaceHomeView({
  header,
  footer,
  categories = [],
  featuredProducts = [],
  latestProducts = [],
  stores = [],
  promotions = [],
  loading = false,
  error = '',
  onNavigate,
  onAddToCart,
  showDiscoverStores = false,
  onCopyCouponCode = async code => navigator.clipboard.writeText(code)
}) {
  const [searchTerm, setSearchTerm] = useState('');

  const submitSearch = event => {
    event.preventDefault();
    const term = searchTerm.trim();
    onNavigate(term ? '/products?search=' + encodeURIComponent(term) : '/products');
  };

  return (
    <main className="market-home">
      {header}
      <section className="market-hero" aria-labelledby="market-hero-title">
        <div className="market-hero-copy">
          <small>ONE MARKETPLACE. MANY GREAT FINDS.</small>
          <h1 id="market-hero-title">Discover more.<br /><span>Shop from independent stores.</span></h1>
          <p>Explore products across categories and discover the sellers behind them.</p>
          <form className="market-hero-search" role="search" onSubmit={submitSearch}>
            <Search size={20} aria-hidden="true" />
            <input
              type="search"
              aria-label="Search marketplace products"
              placeholder="What are you looking for?"
              value={searchTerm}
              onChange={event => setSearchTerm(event.target.value)}
            />
            <button type="submit">Search</button>
          </form>
          <div className="market-hero-actions">
            <button type="button" onClick={() => onNavigate('/products')}>Explore products <ArrowRight size={17} /></button>
            {showDiscoverStores && <button type="button" className="market-secondary" onClick={() => onNavigate('/stores')}>Discover stores</button>}
          </div>
        </div>
      </section>

      <div className="market-content">
        <section className="market-section" id="market-categories">
          <SectionHeading
            eyebrow="FIND YOUR NEXT FAVORITE"
            title="Shop by category"
            description="Browse collections and find what you need."
            actionLabel="All products"
            onAction={() => onNavigate('/products')}
          />
          {loading ? <p>Loading categories...</p> : categories.length ? (
            <div className="market-categories">
              {categories.map(category => {
                const Icon = categoryIcons[category.categoryName] || Store;
                return (
                  <button type="button" key={category.categoryId} onClick={() => onNavigate('/products?category=' + category.categoryId)}>
                    <CategoryImage imageUrl={category.imageUrl} Icon={Icon} />
                    <strong>{category.categoryName}</strong>
                    <small>Explore collection <ArrowRight size={13} /></small>
                  </button>
                );
              })}
            </div>
          ) : <p>No categories are available yet.</p>}
        </section>

        <section className="market-section">
          <SectionHeading
            eyebrow="POPULAR DISCOVERIES"
            title="Featured products"
            description="Explore products available across the marketplace."
            actionLabel="Shop all products"
            onAction={() => onNavigate('/products')}
          />
          {error ? <p role="alert">{error}</p> : loading ? <p>Loading products...</p> : featuredProducts.length ? (
            <div className="market-products">{featuredProducts.map(product => (
              <ProductCard key={product.productId} product={product} onAddToCart={onAddToCart} />
            ))}</div>
          ) : <p className="market-empty">Products will appear here when available.</p>}
        </section>

        <StoreSection stores={stores} onNavigate={onNavigate} />
        <PromotionSection promotions={promotions} onCopyCouponCode={onCopyCouponCode} />

        <section className="market-section">
          <SectionHeading
            eyebrow="JUST ADDED"
            title="New arrivals"
            description="Take a look at the latest additions."
          />
          {loading ? <p>Loading new arrivals...</p> : latestProducts.length ? (
            <div className="market-products market-latest">{latestProducts.map(product => (
              <ProductCard key={product.productId} product={product} onAddToCart={onAddToCart} />
            ))}</div>
          ) : <p>No new products yet.</p>}
        </section>
      </div>
      {footer}
    </main>
  );
}
