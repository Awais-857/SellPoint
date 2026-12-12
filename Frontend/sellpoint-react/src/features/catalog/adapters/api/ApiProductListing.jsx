import React, { useCallback } from 'react';
import { apiCatalogService } from '../../../../services/catalogService';
import { addToCart } from '../../../../services/cartHelper';
import CustomerHeader from '../../../../components/CustomerHeader';
import ProductListingView from '../../views/ProductListingView';

export default function ApiProductListing() {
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
      catalogService={apiCatalogService}
      isDemoMode={false}
      Header={CustomerHeader}
      onAddToCart={handleAddToCart}
    />
  );
}
