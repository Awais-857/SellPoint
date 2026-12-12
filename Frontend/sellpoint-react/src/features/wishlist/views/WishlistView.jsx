import React from 'react';
import { Heart } from 'lucide-react';
import CustomerPageLayout from '../../../components/CustomerPageLayout';
import CustomerPageHeading from '../../../components/CustomerPageHeading';
import styles from './WishlistView.module.css';

export default function WishlistView({
  header, footer, items = [], loading = false, error = '', message = '',
  onRetry, onRemove, onPrimaryAction, onExplore, classNames
}) {
  return (
    <CustomerPageLayout header={header} footer={footer}>
      <section className={classNames.content + ' ' + styles.content}>
        <CustomerPageHeading
          eyebrow="YOUR SHOPPING"
          title="My wishlist"
          description="Keep products you may want to purchase later."
          icon={<Heart size={20} strokeWidth={1.8} />}
        />
        {message && <p role="status" className={classNames.feedback}>{message}</p>}
        {error && <div role="alert" className={classNames.error}>
          <p>{error}</p>
          {onRetry && <button type="button" onClick={onRetry}>Try again</button>}
        </div>}
        {loading ? <p role="status" className={classNames.loading}>Loading wishlist...</p> :
          !items.length ? <div className={classNames.empty}>
            <h2>Your wishlist is empty</h2>
            <p>Save products using the heart button while browsing.</p>
            <button type="button" className={classNames.emptyButton || undefined} onClick={onExplore}>Explore products</button>
          </div> :
          <div className={classNames.grid}>
            {items.map(item => <article className={classNames.card} key={item.productId}>
              {item.isVisible && item.imageUrl ? <img src={item.imageUrl} alt={item.productName} /> :
                item.imageFallback || <span className="sp-public-icon"><Heart /></span>}
              <div className={classNames.info || undefined}>
                <h2>{item.productName}</h2>
                {item.isVisible ? <p>{item.businessName}</p> :
                  <p className={classNames.unavailable}>{item.unavailableDescription}</p>}
                {item.isAvailable ? <strong>${(Number(item.price) * (1 - Number(item.discountPercent || 0) / 100)).toFixed(2)}</strong> :
                  <span className={classNames.status}>{item.statusLabel}</span>}
                <div className={classNames.actions}>
                  {item.isAvailable && item.primaryActionLabel &&
                    <button type="button" className={classNames.primaryButton || undefined}
                      onClick={() => onPrimaryAction(item)}>{item.primaryActionLabel}</button>}
                  <button type="button" className={classNames.secondaryButton || undefined}
                    onClick={() => onRemove(item.productId)}>Remove</button>
                </div>
              </div>
            </article>)}
          </div>}
      </section>
    </CustomerPageLayout>
  );
}
