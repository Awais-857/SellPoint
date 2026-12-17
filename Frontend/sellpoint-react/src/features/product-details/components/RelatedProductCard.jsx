import React from 'react';
import { Link } from 'react-router-dom';
import styles from '../views/ProductDetailView.module.css';

const formatPrice = value => `$${Number(value || 0).toFixed(2)}`;

export default function RelatedProductCard({ product }) {
  const hasDiscount = Number(product.discountPercent) > 0;
  const discountedPrice = Number(product.price || 0) * (1 - Number(product.discountPercent || 0) / 100);
  const rating = Number(product.averageRating || 0);
  const reviewCount = Number(product.reviewCount || 0);

  return (
    <article className={styles.relatedCard}>
      <Link className={styles.relatedCardLink} to={`/product/${product.productId}`}
        aria-label={`View ${product.productName}`}>
        <div className={styles.relatedImage}>
          {product.imageUrl
            ? <img src={product.imageUrl} alt="" loading="lazy" />
            : <span className={styles.noImageSmall}>No image</span>}
        </div>
        <div className={styles.relatedCardInfo}>
          <h3>{product.productName}</h3>
          {product.businessName && <p className={styles.relatedVendor}>{product.businessName}</p>}
          {reviewCount > 0 && (
            <p className={styles.relatedRating} aria-label={`${rating} out of 5 stars, ${reviewCount} reviews`}>
              <span aria-hidden="true">{'★'.repeat(Math.floor(rating))}{'☆'.repeat(5 - Math.floor(rating))}</span>
              <span>({reviewCount})</span>
            </p>
          )}
          <p className={styles.relatedPrice}>
            {hasDiscount
              ? <><span className={styles.relatedOriginalPrice}>{formatPrice(product.price)}</span> {formatPrice(discountedPrice)}</>
              : formatPrice(product.price)}
          </p>
        </div>
      </Link>
    </article>
  );
}
