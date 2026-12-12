import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { addToCart } from '../../../../services/cartHelper';
import { apiWishlistService } from '../../../../services/wishlistService';
import CustomerHeader from '../../../../components/CustomerHeader';
import CustomerFooter from '../../../../components/CustomerFooter';
import WishlistView from '../../views/WishlistView';
import '../../../../components/CustomerPublicPages.css';
export default function ApiWishlist() {
  const navigate = useNavigate();
  const [items, setItems] = useState([]), [loading, setLoading] = useState(true), [error, setError] = useState(''), [message, setMessage] = useState('');
  const refresh = useCallback(async () => {
    setLoading(true); setError('');
    try { setItems(await apiWishlistService.getItems()); }
    catch (err) { setError(err.response?.data?.message || 'Your wishlist could not be loaded.'); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => {
    refresh(); window.addEventListener('sellpointWishlistUpdated', refresh);
    return () => window.removeEventListener('sellpointWishlistUpdated', refresh);
  }, [refresh]);
  const remove = async id => {
    try { await apiWishlistService.remove(id); setItems(current => current.filter(item => Number(item.productId) !== Number(id))); setMessage('Product removed from your wishlist.'); setError(''); }
    catch (err) { setError(err.response?.data?.message || 'Unable to remove this product.'); }
  };
  const move = async product => {
    try { await addToCart(product, 1); await remove(product.productId); setMessage('Product moved to your cart.'); }
    catch (err) { setError(err.message || 'Unable to add this product to your cart.'); }
  };
  return <WishlistView mode="api" header={<CustomerHeader />} footer={<CustomerFooter />} items={items} loading={loading} error={error} message={message} onRetry={refresh} onRemove={remove} onPrimaryAction={move} onExplore={() => navigate('/products')} />;
}
