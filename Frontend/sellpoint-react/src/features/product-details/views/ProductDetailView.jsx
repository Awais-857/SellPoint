import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import styles from './ProductDetailView.module.css';
import CustomerFooter from '../../../components/CustomerFooter';
import { DemoWishlistButton } from '../../../demo/DemoWishlistPages';
import ApiWishlistButton from '../../../components/CustomerWishlistButton';

export default function ProductDetailView({
  product, loading, error, quantity, addingToCart, purchaseFeedback,
  reviews, relatedProducts, selectedVariant, availableStock, displayedPrice,
  isDemoMode, Header, onQuantityChange, onIncrementQuantity,
  onDecrementQuantity, onVariantChange, onAddToCart, onBuyNow
}) {
  const navigate = useNavigate();
  const handleQuantityChange = onQuantityChange;
  const incrementQuantity = onIncrementQuantity;
  const decrementQuantity = onDecrementQuantity;
  const handleAddToCart = onAddToCart;
  const handleBuyNow = onBuyNow;
  const selectedVariantChange = onVariantChange;
  const discountedPrice = displayedPrice * (1 - (product?.discountPercent || 0) / 100);
  const hasDiscount = (product?.discountPercent || 0) > 0;
  const savings = displayedPrice - discountedPrice;
  return (
    if (loading) {
        return (
            <div className={styles['product-detail-container']}>
                <Header />
                <div className={styles['loading-state']}>
                    <div className={styles['spinner']}></div>
                    <p>Loading product details...</p>
                </div>
                <CustomerFooter />
            </div>
        );
    }

    if (error || !product) {
        return (
            <div className={styles['product-detail-container']}>
                {isDemoMode ? <DemoCustomerHeader /> : <CustomerHeader />}
                <div className={styles['error-state']}>
                    <p>{error || 'Product not found'}</p>
                    <button onClick={() => navigate('/products')}>Back to Shop</button>
                </div>
                <CustomerFooter />
            </div>
        );
    }

    return (
        <div className={styles['product-detail-container']}>
            {/* Header */}
            {isDemoMode ? <DemoCustomerHeader /> : <CustomerHeader />}

            {/* Breadcrumb */}
            <nav className={styles['breadcrumb']} aria-label="Breadcrumb">
                <ol>
                    <li><Link to="/">Home</Link></li>
                    <li><Link to={`/products?category=${product.categoryId}`}>{product.categoryName}</Link></li>
                    <li aria-current="page"><span className={styles['current']}>{product.productName}</span></li>
                </ol>
            </nav>

            {/* Product Main Info */}
            <div className={styles['product-main']}>
                {/* Product Images */}
                <div className={styles['product-gallery']}>
                    <div className={styles['main-image']}>
                        {product.imageUrl ? (
                            <img src={product.imageUrl} alt={product.productName} />
                        ) : (
                            <div className={styles['no-image-large']}>No Image Available</div>
                        )}
                        {hasDiscount && (
                            <span className={styles['discount-badge-large']}>-{product.discountPercent}%</span>
                        )}
                    </div>
                </div>

                {/* Product Details */}
                <div className={styles['product-info']}>
                    <div className="demo-product-title-row"><h1 className={styles['product-title']}>{product.productName}</h1>{isDemoMode ? <DemoWishlistButton product={product} /> : <ApiWishlistButton product={product} />}</div>

                    <div className={styles['product-meta']}>
                        <span className={styles['vendor-name']}>
                            Sold by: <strong><button type="button" className="demo-product-store-link" onClick={() => navigate('/store/' + product.vendorId)}>{product.businessName}</button></strong>
                        </span>
                        <div className={styles['product-rating-large']}>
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
                        ) : (
                            <span className={styles['price-large']}>${displayedPrice.toFixed(2)}</span>
                        )}
                    </div>

                    {isDemoMode && Array.isArray(product.variants) && product.variants.length > 0 && <div className="demo-variant-selector">
                        <label htmlFor="demo-product-variant">Choose an option</label>
                        <select id="demo-product-variant" value={selectedVariant?.variantId || ''} onChange={event => selectedVariantChange(event.target.value)}>
                            {product.variants.map(variant => <option key={variant.variantId} value={variant.variantId} disabled={Number(variant.stockQuantity) <= 0}>{variant.variantName} — {Number(variant.stockQuantity)} available</option>)}
                        </select>
                    </div>}
                    <div className={styles['product-stock']}>
                        {availableStock > 0 ? (
                            <span className={styles['in-stock']}>✓ In Stock ({availableStock} available)</span>
                        ) : (
                            <span className={styles['out-of-stock']}>✗ Out of Stock</span>
                        )}
                    </div>

                    {product.sku && (
                        <div className={styles['product-sku']}>
                            SKU: {product.sku}
                        </div>
                    )}

                    <div className={styles['product-description']}>
                        <h3>Description</h3>
                        <p>{product.description || 'No description available.'}</p>
                    </div>

                    {purchaseFeedback.message && <p className={styles['purchase-feedback']} role={purchaseFeedback.type === 'error' ? 'alert' : 'status'}>{purchaseFeedback.message}</p>}

                    {availableStock > 0 && (
                        <div className={styles['purchase-section']}>
                            <div className={styles['quantity-selector']}>
                                <label>Quantity:</label>
                                <div className={styles['quantity-controls']}>
                                    <button onClick={decrementQuantity} disabled={quantity <= 1}>-</button>
                                    <input
                                        type="number"
                                        value={quantity}
                                        onChange={handleQuantityChange}
                                        min="1"
                                        max={availableStock}
                                    />
                                    <button onClick={incrementQuantity} disabled={quantity >= availableStock}>+</button>
                                </div>
                            </div>

                            <div className={styles['action-buttons']}>
                                <button
                                    className={styles['add-to-cart-btn-large']}
                                    onClick={handleAddToCart}
                                    disabled={addingToCart || availableStock <= 0}
                                >
                                    {addingToCart ? 'Adding...' : 'Add to Cart'}
                                </button>
                                <button
                                    className={styles['buy-now-btn']}
                                    onClick={handleBuyNow}
                                    disabled={addingToCart || availableStock < quantity}
                                >
                                    Buy Now
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Reviews Section */}
            <div className={styles['reviews-section']}>
                <h2>Customer Reviews</h2>
                {reviews.length === 0 ? (
                    <p className={styles['no-reviews']}>No reviews yet. Be the first to review this product!</p>
                ) : (
                    <div className={styles['reviews-list']}>
                        {reviews.map(review => (
                            <div key={review.reviewId} className={styles['review-card']}>
                                <div className={styles['review-header']}>
                                    <span className={styles['reviewer-name']}>{review.customerName}</span>
                                    <div className={styles['review-rating']}>
                                        {'★'.repeat(review.rating)}
                                        {'☆'.repeat(5 - review.rating)}
                                    </div>
                                    <span className={styles['review-date']}>
                                        {new Date(review.createdDate).toLocaleDateString()}
                                    </span>
                                </div>
                                <p className={styles['review-comment']}>{review.comment}</p>
                                {review.verifiedPurchase && <span className="demo-review-verified">✓ Verified purchase</span>}
                                {review.vendorResponse && <div className="demo-product-vendor-response"><strong>Response from {review.vendorResponse.vendorName}</strong><p>{review.vendorResponse.comment}</p><small>{new Date(review.vendorResponse.respondedAt).toLocaleDateString()}</small></div>}
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Related Products */}
            {relatedProducts.length > 0 && (
                <div className={styles['related-products']}>
                    <h2>You May Also Like</h2>
                    <div className={styles['related-grid']}>
                        {relatedProducts.map(related => (
                            <div
                                key={related.productId}
                                className={styles['related-card']}
                                onClick={() => navigate(`/product/${related.productId}`)}
                            >
                                <div className={styles['related-image']}>
                                    {related.imageUrl ? (
                                        <img src={related.imageUrl} alt={related.productName} />
                                    ) : (
                                        <div className={styles['no-image-small']}>No Image</div>
                                    )}
                                </div>
                                <h4>{related.productName}</h4>
                                <p className={styles['related-price']}>${related.price.toFixed(2)}</p>
                            </div>
                        ))}
                    </div>
                </div>
            )}
            <CustomerFooter />
        </div>
    );
    );
}
