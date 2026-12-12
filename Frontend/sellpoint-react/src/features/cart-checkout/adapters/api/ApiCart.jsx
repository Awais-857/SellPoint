import React from 'react';
import CartView from '../../views/CartView';
import { isLoggedIn, getCart, updateQuantity, removeItem, clearCart } from '../../../../services/cartHelper';
import CustomerHeader from '../../../../components/CustomerHeader';
const cartService = { isLoggedIn, getCart, updateQuantity, removeItem, clearCart };
export default function ApiCart() { return <CartView cartService={cartService} isDemoMode={false} Header={CustomerHeader} />; }
