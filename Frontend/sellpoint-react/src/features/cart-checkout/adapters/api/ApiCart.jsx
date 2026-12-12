import React from 'react';
import { useNavigate } from 'react-router-dom';
import { isLoggedIn, getCart, updateQuantity, removeItem, clearCart } from '../../../../services/cartHelper';
import CustomerHeader from '../../../../components/CustomerHeader';
import CustomerFooter from '../../../../components/CustomerFooter';
import CartView from '../../views/CartView';
import useCartController from '../../hooks/useCartController';

const cartService = { getCart, updateQuantity, removeItem, clearCart };

export default function ApiCart() {
  const navigate = useNavigate();
  const cart = useCartController(cartService);
  const isAuthenticated = isLoggedIn();

  const handleCheckout = () => {
    if (!isAuthenticated) {
      alert('Please log in to proceed with checkout.');
      navigate('/login', { state: { from: 'checkout' } });
      return;
    }
    navigate('/checkout');
  };

  const handleClearCart = () => {
    if (window.confirm('Are you sure you want to clear your entire cart?')) cart.clearCart();
  };

  return (
    <CartView
      header={<CustomerHeader />}
      footer={<CustomerFooter />}
      cartItems={cart.cartItems}
      groupedItems={cart.groupedItems}
      cartSummary={cart.cartSummary}
      loading={cart.loading}
      error={cart.error}
      actionError={cart.actionError}
      updating={cart.updating}
      onRetry={cart.refreshCart}
      onDismissActionError={cart.dismissActionError}
      onUpdateQuantity={cart.updateQuantity}
      onRemoveItem={cart.removeItem}
      isAuthenticated={isAuthenticated}
      showGuestBanner={!isAuthenticated}
      checkoutLabel={isAuthenticated ? 'Proceed to Checkout' : 'Log in to Checkout'}
      onClearCart={handleClearCart}
      onCheckout={handleCheckout}
      onContinueShopping={() => navigate('/products')}
    />
  );
}
