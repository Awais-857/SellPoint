import React from 'react';
import { IS_DEMO_MODE } from '../config/appConfig';
import ApiCart from '../features/cart-checkout/adapters/api/ApiCart';
import DemoCart from '../features/cart-checkout/adapters/demo/DemoCart';
// Backwards-compatible entry point for existing imports.
export default function Cart() { return IS_DEMO_MODE ? <DemoCart /> : <ApiCart />; }
