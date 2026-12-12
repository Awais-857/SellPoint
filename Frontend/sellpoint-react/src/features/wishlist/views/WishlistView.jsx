import React from 'react';
import { Heart } from 'lucide-react';
import CustomerPageLayout from '../../../components/CustomerPageLayout';
import CustomerPageHeading from '../../../components/CustomerPageHeading';
import styles from './WishlistView.module.css';

export default function WishlistView({
  header, footer, items = [], loading = false, error = '', message = '',
  onRetry, onRemove, onPrimaryAction, onExplore
}) {
  return (
    <CustomerPageLayout header={header} footer={footer}>
      <section className={styles.content}>
        <CustomerPageHeading eyebrow="YOUR SHOPPING" title="My wishlist"
          description="Keep products you may want to purchase later." />

        {message && <p role="status" className={styles.feedback}>{message}</p>}
        {error && <div role="alert" className={styles.error}>
          <p>{error}</p>
          {onRetry && <button type="button" onClick={onRetry}>Try again</button>}
        </div>}

        {loading ? <p role="status" className={styles.loading}>Loading wishlist...</p> :
          !items.length ? <div className={styles.empty}>
            <div className={styles.emptyIcon} aria-hidden="true"><Heart size={38} strokeWidth={1.6} /></div>
            <h2>Your wishlist is empty</h2>
            <p>Save products using the heart button while browsing.</p>
            <button type="button" className={styles.primaryButton} onClick={onExplore}>Explore products</button>
          </div> :
          <div className={styles.grid}>
            {items.map(item => <article className={styles.card} key={item.productId}>
              <div className={styles.image}>
                {item.isVisible && item.imageUrl ? <img src={item.imageUrl} alt={item.productName} /> :
                  <div className={styles.imageFallback} role="img" aria-label="Wishlist item image unavailable">
                    <Heart size={30} strokeWidth={1.5} aria-hidden="true" />
                  </div>}
              </div>
              <div className={styles.info}>
                <h2>{item.productName}</h2>
                {item.isVisible ? <p>{item.businessName}</p> :
                  <p className={styles.unavailable}>{item.unavailableDescription}</p>}
                {item.isAvailable ? <strong>${(Number(item.price) * (1 - Number(item.discountPercent || 0) / 100)).toFixed(2)}</strong> :
                  <span className={styles.status}>{item.statusLabel}</span>}
                <div className={styles.actions}>
                  {item.isAvailable && item.primaryActionLabel &&
                    <button type="button" className={styles.primaryButton} onClick={() => onPrimaryAction(item)}>{item.primaryActionLabel}</button>}
                  <button type="button" className={styles.secondaryButton} onClick={() => onRemove(item.productId)}>Remove</button>
                </div>
              </div>
            </article>)}
          </div>}
      </section>
    </CustomerPageLayout>
  );
}
