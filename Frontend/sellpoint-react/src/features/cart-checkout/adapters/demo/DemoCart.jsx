import React from 'react';
import CartView from '../../views/CartView';
import { isLoggedIn, getCart, updateQuantity, removeItem, clearCart } from '../../../../services/cartHelper';
import DemoCustomerHeader from '../../../../demo/DemoCustomerHeader';
const cartService = { isLoggedIn, getCart, updateQuantity, removeItem, clearCart };
export default function DemoCart() { return <CartView cartService={cartService} isDemoMode Header={DemoCustomerHeader} />; }
