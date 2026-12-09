// src/components/ProductCard.jsx
import React from 'react';
import { useNavigate } from 'react-router-dom';
import styles from './ProductListing.module.css';
import { IS_DEMO_MODE } from '../config/appConfig';
import { DemoWishlistButton } from '../demo/DemoWishlistPages';
import { ApiWishlistButton } from './CustomerMarketplacePages';

function ProductCard({ product, onAddToCart }) {
    const navigate = useNavigate();
    const discountedPrice = product.price * (1 - (product.discountPercent || 0) / 100);
    const hasDiscount = product.discountPercent > 0;

    return (
        <div className={styles['product-card']}>
            <div className={styles['product-card-image']}>
                <button
                    type="button"
                    className={styles['product-image-link']}
                    onClick={() => navigate(`/product/${product.productId}`)}
                    aria-label={`View ${product.productName}`}
                >
                    {product.imageUrl ? (
                        <img src={product.imageUrl} alt="" />
                    ) : (
                        <div className={styles['no-image']}>No Image</div>
                    )}
                    {hasDiscount && (
                        <span className={styles['discount-badge']}>-{product.discountPercent}%</span>
                    )}
                </button>
                {IS_DEMO_MODE ? <DemoWishlistButton product={product} /> : <ApiWishlistButton product={product} />}
            </div>

            <div className={styles['product-card-info']}>
                <h3 className={styles['product-name-heading']}>
                    <button
                        type="button"
                        onClick={() => navigate(`/product/${product.productId}`)}
                        className={styles['product-name']}
                    >
                        {product.productName}
                    </button>
                </h3>

                <p className={styles['product-vendor']}>
                    {IS_DEMO_MODE
                        ? <button type="button" className={styles['product-store-link']} onClick={() => navigate('/store/' + product.vendorId)}>{product.businessName}</button>
                        : product.businessName}
                </p>
                <div
                    className={styles['product-rating']}
                    role="img"
                    aria-label={product.reviewCount ? `${product.averageRating || 0} out of 5 stars, ${product.reviewCount} reviews` : 'No reviews yet'}
                >
                    {product.reviewCount ? (
                        <>
                            {'★'.repeat(Math.floor(product.averageRating || 0))}
                            {'☆'.repeat(5 - Math.floor(product.averageRating || 0))}
                            <span>({product.reviewCount})</span>
                        </>
                    ) : (
                        <span className={styles['no-reviews']}>No reviews yet</span>
                    )}
                </div>
                {product.stockQuantity !== undefined && product.stockQuantity !== null && (
                    <p className={`${styles['product-stock-status']} ${Number(product.stockQuantity) > 0 ? '' : styles['out-of-stock']}`}>
                        {Number(product.stockQuantity) > 0 ? 'In stock' : 'Out of stock'}
                    </p>
                )}

                <div className={styles['product-price']}>
                    {hasDiscount ? (
                        <>
                            <span className={styles['original-price']}>${product.price.toFixed(2)}</span>
                            <span className={styles['discounted-price']}>${discountedPrice.toFixed(2)}</span>
                        </>
                    ) : (
                        <span className={styles['price']}>${product.price.toFixed(2)}</span>
                    )}
                </div>

                <button
                    className={styles['add-to-cart-btn']}
                    onClick={() => onAddToCart(product)}
                    disabled={product.stockQuantity === 0}
                >
                    {product.stockQuantity === 0 ? 'Out of Stock' : IS_DEMO_MODE && product.variants?.length ? 'Choose options' : 'Add to Cart'}
                </button>
            </div>
        </div>
    );
}

export default ProductCard;