import React, { useCallback } from 'react';
import { apiCatalogService } from '../../../../services/catalogService';
import { addToCart } from '../../../../services/cartHelper';
import CustomerHeader from '../../../../components/CustomerHeader';
import CustomerFooter from '../../../../components/CustomerFooter';
import ProductListingView from '../../views/ProductListingView';
import useProductListingController from '../../hooks/useProductListingController';

export default function ApiProductListing() {
  const controller = useProductListingController({ catalogService: apiCatalogService, isDemoMode: false });
  const handleAddToCart = useCallback(async (product) => {
    try {
      await addToCart(product, 1);
      window.alert(`${product.productName} added to cart!`);
    } catch (error) {
      console.error('Failed to add to cart', error);
      window.alert('Failed to add to cart. Please try again.');
    }
  }, []);

  return (
    <ProductListingView
      controller={controller}
      isDemoMode={false}
      Header={CustomerHeader}
      Footer={CustomerFooter}
      onAddToCart={handleAddToCart}
    />
  );
}
