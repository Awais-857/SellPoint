import React from 'react';
import styles from './ProductRecommendations.module.css';
import RelatedProductCard from './RelatedProductCard';

export default function ProductRecommendations({ products = [] }) {
  if (!products.length) return null;

  return (
    <section className={styles.section} aria-labelledby="related-products-heading">
      <h2 className={styles.heading} id="related-products-heading">You May Also Like</h2>
      <div className={styles.grid}>
        {products.map(product => (
          <RelatedProductCard key={product.productId} product={product} />
        ))}
      </div>
    </section>
  );
}
