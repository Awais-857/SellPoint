import React from 'react';
import { apiCatalogService } from '../../../../services/apiCatalogService';
import { apiCartService } from '../../../../services/apiCartService';
import CustomerHeader from '../../../../components/CustomerHeader';
import ApiWishlistButton from '../../../../components/CustomerWishlistButton';
import useProductDetailController from '../../hooks/useProductDetailController';
import ProductDetailView from '../../views/ProductDetailView';

export default function ApiProductDetail() {
  const controller = useProductDetailController({
    catalogService: apiCatalogService,
    addToCart: apiCartService.addToCart,
    isDemoMode: false
  });
  return <ProductDetailView {...controller} isDemoMode={false} Header={CustomerHeader} WishlistButton={ApiWishlistButton} />;
}
