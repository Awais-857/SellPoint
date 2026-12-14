import React from 'react';
import { ArrowRight, BookOpen, BriefcaseBusiness, Dumbbell, Gamepad2, Home as HomeIcon, Monitor, Package, Shirt, Sparkles, Store } from 'lucide-react';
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

function HeroProductTile({ product, onNavigate, featured = false }) {
  const [imageFailed, setImageFailed] = React.useState(false);
  const price = Number(product.price);
  const hasPrice = product.price !== null && product.price !== undefined && product.price !== '' && Number.isFinite(price);

  return (
    <button
      type="button"
      className={`market-hero-product${featured ? ' market-hero-product-featured' : ' market-hero-product-secondary'}`}
      onClick={() => onNavigate('/product/' + product.productId)}
      aria-label={'View ' + product.productName}
    >
      <span className="market-hero-product-image">
        {product.imageUrl && !imageFailed
          ? <img src={product.imageUrl} alt="" onError={() => setImageFailed(true)} />
          : <Package aria-hidden="true" />}
      </span>
      <span className="market-hero-product-info">
        <strong>{product.productName}</strong>
        {hasPrice && <small>${price.toFixed(2)}</small>}
      </span>
      <ArrowRight className="market-hero-product-arrow" size={16} aria-hidden="true" />
    </button>
  );
}

function SellerSpotlight({ store, onNavigate }) {
  const [logoFailed, setLogoFailed] = React.useState(false);
  if (!store) return null;

  const productCount = Number(store.productCount);
  const hasProductCount = Number.isFinite(productCount) && productCount > 0;

  return (
    <button
      type="button"
      className="market-hero-seller"
      onClick={() => onNavigate('/store/' + store.id)}
      aria-label={'Visit ' + store.name}
    >
      <span className="market-hero-seller-logo">
        {store.logoUrl && !logoFailed
          ? <img src={store.logoUrl} alt="" onError={() => setLogoFailed(true)} />
          : <Store size={22} aria-hidden="true" />}
      </span>
      <span className="market-hero-seller-info">
        <small>FEATURED SELLER</small>
        <strong>{store.name}</strong>
        <span>{store.description || 'Discover this independent seller.'}</span>
        {hasProductCount && <span className="market-hero-seller-count">{productCount} products to explore</span>}
      </span>
      <ArrowRight className="market-hero-seller-arrow" size={18} aria-hidden="true" />
    </button>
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

function PromotionSection({ promotions }) {
  if (!promotions.length) return null;
  return (
    <section className="market-section market-promotions">
      <SectionHeading
        eyebrow="SPECIAL OFFERS"
        title="Save on your next order"
        description="Use an available coupon at checkout."
      />
      <div className="market-promotion-list">
        {promotions.map(coupon => (
          <article key={coupon.couponId}>
            <div>
              <strong>{coupon.discountType === 'percentage' ? `${coupon.discountValue}% off` : `${Number(coupon.discountValue).toFixed(2)} off`}</strong>
              <p>Use code <b>{coupon.code}</b>{Number(coupon.minimumSubtotal) > 0 ? ` on orders over ${Number(coupon.minimumSubtotal).toFixed(2)}` : ''}</p>
            </div>
            <span>Available offer</span>
          </article>
        ))}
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
  showDiscoverStores = false
}) {
  const heroProducts = featuredProducts.slice(0, 3);
  const featuredSeller = stores[0] || null;

  return (
    <main className="market-home">
      {header}
      <section className="market-hero">
        <div className="market-hero-copy">
          <small>ONE MARKETPLACE. MANY GREAT FINDS.</small>
          <h1>Discover more.<br /><span>Shop from independent stores.</span></h1>
          <p>Explore products across categories and discover the sellers behind them.</p>
          <div className="market-hero-actions">
            <button type="button" onClick={() => onNavigate('/products')}>Explore products <ArrowRight size={17} /></button>
          </div>
        </div>
        <div className="market-hero-showcase" aria-label="Featured marketplace products and seller">
          <div className="market-hero-showcase-heading">
            <span>HANDPICKED FOR YOU</span>
            <small>Discover something worth sharing</small>
          </div>
          {heroProducts.length > 0 ? (
            <div className="market-hero-products">
              <div className="market-hero-featured-column">
                <HeroProductTile product={heroProducts[0]} onNavigate={onNavigate} featured />
              </div>
              {heroProducts.length > 1 && (
                <div className="market-hero-supporting-column">
                  {heroProducts.slice(1).map(product => (
                    <HeroProductTile key={product.productId} product={product} onNavigate={onNavigate} />
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="market-hero-showcase-empty">
              <span><Store size={38} aria-hidden="true" /></span>
              <strong>Explore the marketplace</strong>
              <small>Discover products from independent stores.</small>
            </div>
          )}
          <SellerSpotlight store={featuredSeller} onNavigate={onNavigate} />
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
        <PromotionSection promotions={promotions} />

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
