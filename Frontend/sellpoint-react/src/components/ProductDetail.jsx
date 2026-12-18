import React from 'react';
import { IS_DEMO_MODE } from '../config/appConfig';
import ApiProductDetail from '../features/product-details/adapters/api/ApiProductDetail';
import DemoProductDetail from '../features/product-details/adapters/demo/DemoProductDetail';

export default function ProductDetail() {
  return IS_DEMO_MODE ? <DemoProductDetail /> : <ApiProductDetail />;
}
