import React from 'react';
import styles from '../views/ProductDetailView.module.css';
import RelatedProductCard from './RelatedProductCard';

export default function ProductRecommendations({ products = [] }) {
  if (!products.length) return null;

  return (
    <section className={styles.relatedProducts} aria-labelledby="related-products-heading">
      <h2 id="related-products-heading">You May Also Like</h2>
      <div className={styles.relatedGrid}>
        {products.map(product => (
          <RelatedProductCard key={product.productId} product={product} />
        ))}
      </div>
    </section>
  );
}
