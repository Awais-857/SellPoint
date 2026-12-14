import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import CustomerHeader from '../../../../components/CustomerHeader';
import CustomerFooter from '../../../../components/CustomerFooter';
import { apiCatalogService } from '../../../../services/apiCatalogService';
import { apiStoreService } from '../../../../services/apiStoreService';
import { addToCart } from '../../../../services/apiCartService';
import MarketplaceHomeView from '../../views/MarketplaceHomeView';

const emptyData = { categories: [], featuredProducts: [], latestProducts: [], stores: [] };

export default function ApiMarketplaceHome() {
  const navigate = useNavigate();
  const [data, setData] = useState(emptyData);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    const loadMarketplace = async () => {
      try {
        const [categories, featured, latest] = await Promise.all([
          apiCatalogService.getCategories(),
          apiCatalogService.listProducts({ sortBy: 'Popularity', sortOrder: 'DESC', pageNumber: 1, pageSize: 8 }),
          apiCatalogService.listProducts({ sortBy: 'CreatedDate', sortOrder: 'DESC', pageNumber: 1, pageSize: 4 })
        ]);

        if (active) {
          setData(current => ({
            ...current,
            categories: (categories || []).filter(item => item.isActive !== false).slice(0, 8),
            featuredProducts: featured?.products || [],
            latestProducts: latest?.products || []
          }));
        }
      } catch (loadError) {
        console.error(loadError);
        if (active) setError('We could not load the marketplace. Please try again.');
      } finally {
        if (active) setLoading(false);
      }
    };

    const loadStores = async () => {
      try {
        const stores = await apiStoreService.getStores();
        if (active) setData(current => ({
          ...current,
          stores: (stores || []).slice(0, 3).map(store => ({
            id: store.storeId,
            name: store.storeName,
            description: store.description,
            productCount: store.productCount
          }))
        }));
      } catch (storeError) {
        // Store discovery is an optional homepage section; keep other content visible.
        console.error('Unable to load marketplace stores.', storeError);
      }
    };

    loadMarketplace();
    loadStores();
    return () => { active = false; };
  }, []);

  const handleAddToCart = async product => {
    try {
      await addToCart(product, 1);
      window.alert(product.productName + ' added to cart.');
    } catch (addError) {
      window.alert(addError.message || 'Unable to add this product.');
    }
  };

  return (
    <MarketplaceHomeView
      header={<CustomerHeader />}
      footer={<CustomerFooter />}
      {...data}
      loading={loading}
      error={error}
      onNavigate={navigate}
      onAddToCart={handleAddToCart}
      showDiscoverStores
    />
  );
}
