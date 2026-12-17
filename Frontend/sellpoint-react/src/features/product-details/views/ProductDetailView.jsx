import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import styles from './ProductDetailView.module.css';
import CustomerFooter from '../../../components/CustomerFooter';
import ProductRecommendations from '../components/ProductRecommendations';

export default function ProductDetailView({
  product, loading, error, quantity, addingToCart, purchaseFeedback,
  reviews, reviewError, relatedProducts, selectedVariant, availableStock, displayedPrice,
  isDemoMode, Header, WishlistButton, onQuantityChange, onIncrementQuantity,
  onDecrementQuantity, onVariantChange, onAddToCart, onBuyNow, onRetryReviews, onRetryProduct
}) {
  const navigate = useNavigate();
  const discountedPrice = displayedPrice * (1 - (product?.discountPercent || 0) / 100);
  const hasDiscount = (product?.discountPercent || 0) > 0;
  const savings = displayedPrice - discountedPrice;

  if (loading) {
    return (
      <div className={styles['product-detail-container']}>
        <Header />
        <div className={styles['loading-state']} role="status">
          <div className={styles['spinner']} />
          <p>Loading product details...</p>
        </div>
        <CustomerFooter />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className={styles['product-detail-container']}>
        <Header />
        <div className={styles['error-state']} role="alert">
          <h1>{error === 'Product not found' ? 'Product not found' : "We couldn't load this product"}</h1>
          <p>{error || 'This product may no longer be available.'}</p>
          {error !== 'Product not found' && <button type="button" onClick={onRetryProduct}>Try again</button>}
          <button type="button" onClick={() => navigate('/products')}>Back to Shop</button>
        </div>
        <CustomerFooter />
      </div>
    );
  }

  return (
    <div className={styles['product-detail-container']}>
      <Header />

      <nav className={styles['breadcrumb']} aria-label="Breadcrumb">
        <ol>
          <li><Link to="/">Home</Link></li>
          <li><Link to={`/products?category=${product.categoryId}`}>{product.categoryName || 'Products'}</Link></li>
          <li aria-current="page"><span className={styles['current']}>{product.productName}</span></li>
        </ol>
      </nav>

      <main className={styles['product-main']}>
        <div className={styles['product-gallery']}>
          <div className={styles['main-image']}>
            {product.imageUrl
              ? <img src={product.imageUrl} alt={product.productName} />
              : <div className={styles['no-image-large']}>No Image Available</div>}
            {hasDiscount && <span className={styles['discount-badge-large']}>-{product.discountPercent}%</span>}
          </div>
        </div>

        <section className={styles['product-info']} aria-labelledby="product-title">
          <div className={styles['product-title-row']}>
            <h1 id="product-title" className={styles['product-title']}>{product.productName}</h1>
            <WishlistButton product={product} />
          </div>

          <div className={styles['product-meta']}>
            {product.businessName && (
              <span className={styles['vendor-name']}>
                Sold by: <Link to={`/store/${product.vendorId}`}>{product.businessName}</Link>
              </span>
            )}
            <div className={styles['product-rating-large']} role="img" aria-label={product.reviewCount
              ? `${product.averageRating || 0} out of 5 stars, ${product.reviewCount} reviews`
              : 'No reviews yet'}>
              {'★'.repeat(Math.floor(product.averageRating || 0))}
              {'☆'.repeat(5 - Math.floor(product.averageRating || 0))}
              <span>({product.reviewCount || 0} reviews)</span>
            </div>
          </div>

          <div className={styles['product-price-section']}>
            {hasDiscount ? (
              <>
                <span className={styles['original-price-large']}>${displayedPrice.toFixed(2)}</span>
                <span className={styles['discounted-price-large']}>${discountedPrice.toFixed(2)}</span>
                <span className={styles['savings']}>You save: ${savings.toFixed(2)}</span>
              </>
            ) : <span className={styles['price-large']}>${displayedPrice.toFixed(2)}</span>}
          </div>

          {isDemoMode && Array.isArray(product.variants) && product.variants.length > 0 && (
            <div className={styles['variant-selector']}>
              <label htmlFor="product-variant">Choose an option</label>
              <select id="product-variant" value={selectedVariant?.variantId || ''}
                onChange={event => onVariantChange(event.target.value)}>
                {product.variants.map(variant => (
                  <option key={variant.variantId} value={variant.variantId}
                    disabled={Number(variant.stockQuantity) <= 0}>
                    {variant.variantName} — {Number(variant.stockQuantity)} available
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className={styles['product-stock']}>
            {availableStock > 0
              ? <span className={styles['in-stock']}>✓ In Stock ({availableStock} available)</span>
              : <span className={styles['out-of-stock']}>✗ Out of Stock</span>}
          </div>

          {product.sku && <p className={styles['product-sku']}>SKU: {product.sku}</p>}

          <div className={styles['product-description']}>
            <h2>Description</h2>
            <p>{product.description || 'No description available.'}</p>
          </div>

          {purchaseFeedback.message && (
            <p className={styles['purchase-feedback']}
              role={purchaseFeedback.type === 'error' ? 'alert' : 'status'}>
              {purchaseFeedback.message}
            </p>
          )}

          {availableStock > 0 && (
            <div className={styles['purchase-section']}>
              <div className={styles['quantity-selector']}>
                <label htmlFor="product-quantity">Quantity:</label>
                <div className={styles['quantity-controls']}>
                  <button type="button" onClick={onDecrementQuantity} disabled={quantity <= 1}
                    aria-label="Decrease quantity">−</button>
                  <input id="product-quantity" type="number" value={quantity}
                    onChange={onQuantityChange} min="1" max={availableStock} />
                  <button type="button" onClick={onIncrementQuantity}
                    disabled={quantity >= availableStock} aria-label="Increase quantity">+</button>
                </div>
              </div>
              <div className={styles['action-buttons']}>
                <button type="button" className={styles['add-to-cart-btn-large']} onClick={onAddToCart}
                  disabled={addingToCart || quantity > availableStock}>
                  {addingToCart ? 'Adding...' : 'Add to Cart'}
                </button>
                <button type="button" className={styles['buy-now-btn']} onClick={onBuyNow}
                  disabled={addingToCart || availableStock < quantity}>
                  Buy Now
                </button>
              </div>
            </div>
          )}
        </section>
      </main>

      <section className={styles['reviews-section']} aria-labelledby="reviews-heading">
        <h2 id="reviews-heading">Customer Reviews</h2>
        {reviewError ? (
          <div className={styles['review-error']} role="alert">
            <p>{reviewError}</p>
            <button type="button" onClick={onRetryReviews}>Try again</button>
          </div>
        ) : reviews.length === 0 ? (
          <p className={styles['no-reviews']}>No reviews yet. Be the first to review this product!</p>
        ) : (
          <div className={styles['reviews-list']}>
            {reviews.map(review => (
              <article key={review.reviewId} className={styles['review-card']}>
                <div className={styles['review-header']}>
                  <span className={styles['reviewer-name']}>{review.customerName}</span>
                  <span className={styles['review-rating']} role="img" aria-label={`${review.rating} out of 5 stars`}>
                    {'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}
                  </span>
                  <time className={styles['review-date']} dateTime={review.createdDate}>
                    {new Date(review.createdDate).toLocaleDateString()}
                  </time>
                </div>
                <p className={styles['review-comment']}>{review.comment}</p>
                {review.verifiedPurchase && <span className={styles['verified-purchase']}>✓ Verified purchase</span>}
                {review.vendorResponse && (
                  <div className={styles['vendor-response']}>
                    <strong>Response from {review.vendorResponse.vendorName}</strong>
                    <p>{review.vendorResponse.comment}</p>
                    <small>{new Date(review.vendorResponse.respondedAt).toLocaleDateString()}</small>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </section>

      <ProductRecommendations products={relatedProducts} />
      <CustomerFooter />
    </div>
  );
}
