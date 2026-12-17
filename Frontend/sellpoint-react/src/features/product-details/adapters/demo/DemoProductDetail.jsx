import React from 'react';
import { demoCatalogService } from '../../../../services/demoCatalogService';
import { demoCartService } from '../../../../services/demoCartService';
import DemoCustomerHeader from '../../../../demo/DemoCustomerHeader';
import { DemoWishlistButton } from '../../../../demo/DemoWishlistPages';
import useProductDetailController from '../../hooks/useProductDetailController';
import ProductDetailView from '../../views/ProductDetailView';

export default function DemoProductDetail() {
  const controller = useProductDetailController({
    catalogService: demoCatalogService,
    addToCart: demoCartService.addToCart,
    isDemoMode: true
  });
  return <ProductDetailView {...controller} isDemoMode Header={DemoCustomerHeader} WishlistButton={DemoWishlistButton} />;
}
