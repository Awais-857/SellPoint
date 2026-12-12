import React from 'react';
import { useNavigate } from 'react-router-dom';
import { getCart, updateQuantity, removeItem, clearCart } from '../../../../services/cartHelper';
import DemoCustomerHeader from '../../../../demo/DemoCustomerHeader';
import CustomerFooter from '../../../../components/CustomerFooter';
import CartView from '../../views/CartView';
import useCartController from '../../hooks/useCartController';

const cartService = { getCart, updateQuantity, removeItem, clearCart };

export default function DemoCart() {
  const navigate = useNavigate();
  const cart = useCartController(cartService);

  const handleClearCart = () => {
    if (window.confirm('Are you sure you want to clear your entire cart?')) cart.clearCart();
  };

  return (
    <CartView
      header={<DemoCustomerHeader />}
      footer={<CustomerFooter />}
      {...cart}
      isAuthenticated={false}
      showGuestBanner={false}
      checkoutLabel="Proceed to Checkout"
      onClearCart={handleClearCart}
      onCheckout={() => navigate('/checkout')}
      onContinueShopping={() => navigate('/products')}
    />
  );
}
