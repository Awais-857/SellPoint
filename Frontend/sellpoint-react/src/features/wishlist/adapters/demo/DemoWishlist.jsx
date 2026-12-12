import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { useDemo } from '../../../../demo/DemoProvider';
import { addToCart } from '../../../../services/cartHelper';
import { DEMO_WISHLIST_UPDATED_EVENT, getDemoWishlist, removeDemoWishlistItem } from '../../../../demo/demoWishlistService';
import DemoCustomerHeader from '../../../../demo/DemoCustomerHeader';
import CustomerFooter from '../../../../components/CustomerFooter';
import WishlistView from '../../views/WishlistView';
import '../../../../demo/demoCustomer.css';

const classNames = {
  content: 'demo-shop-content', eyebrow: 'demo-shop-eyebrow',
  intro: 'demo-shop-muted demo-wishlist-intro', feedback: 'demo-shop-feedback',
  error: 'demo-shop-error', loading: 'demo-shop-loading',
  empty: 'demo-shop-card demo-empty-state', emptyButton: 'demo-primary-button',
  grid: 'demo-wishlist-grid', card: 'demo-shop-card demo-wishlist-card',
  info: 'demo-wishlist-info', status: 'demo-wishlist-status',
  actions: 'demo-wishlist-actions', primaryButton: 'demo-primary-button',
  secondaryButton: 'demo-outline-button'
};

const prepareItems = items => items.map(item => ({
  ...item,
  primaryActionLabel: item.variants?.length ? 'Choose options' : 'Move to cart',
  statusLabel: 'Unavailable',
  unavailableDescription: 'This product is no longer publicly available.',
  imageFallback: <div className="demo-wishlist-unavailable"><Heart size={30} strokeWidth={1.5} aria-hidden="true" /></div>
}));

export default function DemoWishlist() {
  const { demoState } = useDemo();
  const navigate = useNavigate();
  const [items, setItems] = useState(() => prepareItems(getDemoWishlist(demoState)));
  const [message, setMessage] = useState('');

  const refresh = useCallback(() => {
    setItems(prepareItems(getDemoWishlist(demoState)));
  }, [demoState]);

  useEffect(() => {
    refresh();
    window.addEventListener(DEMO_WISHLIST_UPDATED_EVENT, refresh);
    return () => window.removeEventListener(DEMO_WISHLIST_UPDATED_EVENT, refresh);
  }, [refresh]);

  const remove = productId => {
    removeDemoWishlistItem(productId);
    refresh();
  };

  const primaryAction = async product => {
    if (product.variants?.length) {
      navigate('/product/' + product.productId);
      return;
    }
    try {
      await addToCart(product, 1);
      remove(product.productId);
      setMessage(product.productName + ' moved to your cart.');
    } catch (err) {
      setMessage(err.message || 'Unable to add this item to your cart.');
    }
  };

  return <WishlistView header={<DemoCustomerHeader />} footer={<CustomerFooter />}
    items={items} message={message} onRemove={remove} onPrimaryAction={primaryAction}
    onExplore={() => navigate('/products')} classNames={classNames} />;
}
