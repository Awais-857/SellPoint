import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDemo } from '../../../../demo/DemoProvider';
import { addToCart } from '../../../../services/cartHelper';
import { DEMO_WISHLIST_UPDATED_EVENT, getDemoWishlist, removeDemoWishlistItem } from '../../../../demo/demoWishlistService';
import DemoCustomerHeader from '../../../../demo/DemoCustomerHeader';
import CustomerFooter from '../../../../components/CustomerFooter';
import WishlistView from '../../views/WishlistView';
import '../../../../demo/demoCustomer.css';
export default function DemoWishlist() {
  const { demoState } = useDemo(), navigate = useNavigate();
  const [items, setItems] = useState(() => getDemoWishlist(demoState)), [message, setMessage] = useState('');
  const refresh = useCallback(() => setItems(getDemoWishlist(demoState)), [demoState]);
  useEffect(() => {
    refresh(); window.addEventListener(DEMO_WISHLIST_UPDATED_EVENT, refresh);
    return () => window.removeEventListener(DEMO_WISHLIST_UPDATED_EVENT, refresh);
  }, [refresh]);
  const remove = productId => { removeDemoWishlistItem(productId); refresh(); };
  const primaryAction = async product => {
    if (product.variants?.length) { navigate('/product/' + product.productId); return; }
    try { await addToCart(product, 1); remove(product.productId); setMessage(product.productName + ' moved to your cart.'); }
    catch (err) { setMessage(err.message || 'Unable to add this item to your cart.'); }
  };
  return <WishlistView mode="demo" header={<DemoCustomerHeader />} footer={<CustomerFooter />} items={items} message={message} onRemove={remove} onPrimaryAction={primaryAction} onExplore={() => navigate('/products')} />;
}
