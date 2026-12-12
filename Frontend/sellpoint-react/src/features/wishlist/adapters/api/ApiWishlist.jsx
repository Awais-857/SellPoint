import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { addToCart } from '../../../../services/cartHelper';
import { apiWishlistService, WISHLIST_UPDATED_EVENT } from '../../../../services/apiWishlistService';
import CustomerHeader from '../../../../components/CustomerHeader';
import CustomerFooter from '../../../../components/CustomerFooter';
import WishlistView from '../../views/WishlistView';
import '../../../../components/CustomerPublicPages.css';

const classNames = {
  content: 'sp-public-content', eyebrow: 'sp-public-eyebrow', intro: 'sp-public-intro',
  feedback: 'sp-public-message', error: 'sp-public-error', loading: '',
  empty: 'sp-public-empty', grid: 'sp-wishlist-grid', card: 'sp-public-card sp-wishlist-card',
  status: 'sp-wishlist-unavailable-label', actions: 'sp-public-card-actions',
  secondaryButton: 'secondary', unavailable: 'sp-wishlist-unavailable-label'
};

export default function ApiWishlist() {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const refresh = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await apiWishlistService.getItems();
      setItems(result.map(item => ({
        ...item,
        primaryActionLabel: 'Move to cart',
        statusLabel: item.isVisible ? 'Out of stock' : 'Unavailable',
        unavailableDescription: 'This product is no longer publicly available.'
      })));
    } catch (err) {
      setError(err.response?.data?.message || 'Your wishlist could not be loaded.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
    window.addEventListener(WISHLIST_UPDATED_EVENT, refresh);
    return () => window.removeEventListener(WISHLIST_UPDATED_EVENT, refresh);
  }, [refresh]);

  const remove = async id => {
    try {
      await apiWishlistService.remove(id);
      setItems(current => current.filter(item => Number(item.productId) !== Number(id)));
      setMessage('Product removed from your wishlist.');
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to remove this product.');
    }
  };

  const move = async product => {
    try {
      await addToCart(product, 1);
      await remove(product.productId);
      setMessage('Product moved to your cart.');
    } catch (err) {
      setError(err.message || 'Unable to add this product to your cart.');
    }
  };

  return <WishlistView header={<CustomerHeader />} footer={<CustomerFooter />}
    items={items} loading={loading} error={error} message={message}
    onRetry={refresh} onRemove={remove} onPrimaryAction={move}
    onExplore={() => navigate('/products')} classNames={classNames} />;
}
