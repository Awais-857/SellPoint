import React, { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { demoCatalogService } from '../../../../services/catalogService';
import { addToCart } from '../../../../services/cartHelper';
import DemoCustomerHeader from '../../../../demo/DemoCustomerHeader';
import ProductListingView from '../../views/ProductListingView';

export default function DemoProductListing() {
  const navigate = useNavigate();
  const handleAddToCart = useCallback(async (product) => {
    if (Array.isArray(product.variants) && product.variants.length) {
      navigate(`/product/${product.productId}`);
      return;
    }

    try {
      await addToCart(product, 1);
      window.alert(`${product.productName} added to cart!`);
    } catch (error) {
      console.error('Failed to add to cart', error);
      window.alert('Failed to add to cart. Please try again.');
    }
  }, [navigate]);

  return (
    <ProductListingView
      catalogService={demoCatalogService}
      isDemoMode
      Header={DemoCustomerHeader}
      onAddToCart={handleAddToCart}
    />
  );
}
