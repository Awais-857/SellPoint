import React, { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { demoCatalogService } from '../../../../services/catalogService';
import { addToCart } from '../../../../services/cartHelper';
import DemoCustomerHeader from '../../../../demo/DemoCustomerHeader';
import CustomerFooter from '../../../../components/CustomerFooter';
import ProductListingView from '../../views/ProductListingView';
import useProductListingController from '../../hooks/useProductListingController';

export default function DemoProductListing() {
  const controller = useProductListingController({ catalogService: demoCatalogService, isDemoMode: true });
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
      controller={controller}
      isDemoMode
      Header={DemoCustomerHeader}
      Footer={CustomerFooter}
      onAddToCart={handleAddToCart}
    />
  );
}
