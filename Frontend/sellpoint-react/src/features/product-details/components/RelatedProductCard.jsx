import React from 'react';
import { Link } from 'react-router-dom';
import styles from './ProductRecommendations.module.css';

const formatPrice = value => `$${Number(value || 0).toFixed(2)}`;

export default function RelatedProductCard({ product }) {
  const hasDiscount = Number(product.discountPercent) > 0;
  const discountedPrice = Number(product.price || 0) * (1 - Number(product.discountPercent || 0) / 100);
  const rating = Number(product.averageRating || 0);
  const reviewCount = Number(product.reviewCount || 0);

  return (
    <article className={styles.card}>
      <Link className={styles.link} to={`/product/${product.productId}`}
        aria-label={`View ${product.productName}`}>
        <div className={styles.image}>
          {product.imageUrl
            ? <img src={product.imageUrl} alt="" loading="lazy" />
            : <span className={styles['image-fallback']}>No image</span>}
        </div>
        <div className={styles.info}>
          <h3 className={styles.name}>{product.productName}</h3>
          {product.businessName && <p className={styles.vendor}>{product.businessName}</p>}
          {reviewCount > 0 && (
            <p className={styles.rating} aria-label={`${rating} out of 5 stars, ${reviewCount} reviews`}>
              <span aria-hidden="true">{'★'.repeat(Math.floor(rating))}{'☆'.repeat(5 - Math.floor(rating))}</span>
              <span>({reviewCount})</span>
            </p>
          )}
          <p className={styles.price}>
            {hasDiscount
              ? <><span className={styles['original-price']}>{formatPrice(product.price)}</span> {formatPrice(discountedPrice)}</>
              : formatPrice(product.price)}
          </p>
        </div>
      </Link>
    </article>
  );
}
