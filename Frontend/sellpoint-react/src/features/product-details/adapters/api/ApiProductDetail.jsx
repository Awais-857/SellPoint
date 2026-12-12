import React from 'react';
import { apiCatalogService } from '../../../../services/catalogService';
import { addToCart } from '../../../../services/cartHelper';
import CustomerHeader from '../../../../components/CustomerHeader';
import ApiWishlistButton from '../../../../components/CustomerWishlistButton';
import useProductDetailController from '../../hooks/useProductDetailController';
import ProductDetailView from '../../views/ProductDetailView';

export default function ApiProductDetail() {
  const controller = useProductDetailController({
    catalogService: apiCatalogService, addToCart, isDemoMode: false
  });
  return <ProductDetailView {...controller} isDemoMode={false} Header={CustomerHeader} WishlistButton={ApiWishlistButton} />;
}
