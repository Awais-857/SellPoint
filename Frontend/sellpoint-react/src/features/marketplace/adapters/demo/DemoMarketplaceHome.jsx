import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DemoCustomerHeader from '../../../../demo/DemoCustomerHeader';
import CustomerFooter from '../../../../components/CustomerFooter';
import { useDemo } from '../../../../demo/DemoProvider';
import { DEMO_CATEGORY_IMAGES } from '../../../../demo/demoImageAssets';
import { getPublicDemoStores } from '../../../../demo/demoStoreService';
import { demoCatalogService } from '../../../../services/demoCatalogService';
import { addToCart } from '../../../../services/demoCartService';
import MarketplaceHomeView from '../../views/MarketplaceHomeView';

const emptyData = { categories: [], featuredProducts: [], latestProducts: [], stores: [], promotions: [] };

const getAvailablePromotions = coupons => {
  const today = new Date();
  const dateKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  return (coupons || []).filter(coupon =>
    coupon.isActive &&
    (!coupon.startsAt || coupon.startsAt.slice(0, 10) <= dateKey) &&
    (!coupon.expiresAt || coupon.expiresAt.slice(0, 10) >= dateKey) &&
    (coupon.usageLimit == null || Number(coupon.usageCount || 0) < Number(coupon.usageLimit))
  ).slice(0, 2);
};

export default function DemoMarketplaceHome() {
  const navigate = useNavigate();
  const { demoState } = useDemo();
  const [data, setData] = useState(emptyData);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    const loadMarketplace = async () => {
      try {
        const [categories, featured, latest] = await Promise.all([
          demoCatalogService.getCategories(),
          demoCatalogService.listProducts({ sortBy: 'Popularity', sortOrder: 'DESC', pageNumber: 1, pageSize: 8 }),
          demoCatalogService.listProducts({ sortBy: 'CreatedDate', sortOrder: 'DESC', pageNumber: 1, pageSize: 4 })
        ]);
        if (active) setData({
          categories: (categories || []).filter(item => item.isActive !== false).slice(0, 8).map(item => ({ ...item, imageUrl: DEMO_CATEGORY_IMAGES[item.categoryName] || '' })),
          featuredProducts: featured?.products || [],
          latestProducts: latest?.products || [],
          stores: getPublicDemoStores(demoState).slice(0, 3).map(store => ({
            id: store.vendorId,
            name: store.businessName,
            description: store.tagline || store.city || 'SellPoint seller',
            productCount: store.publicProductCount,
            logoUrl: store.logoUrl
          })),
          promotions: getAvailablePromotions(demoState.coupons)
        });
      } catch (loadError) {
        console.error(loadError);
        if (active) setError('We could not load the marketplace. Please try again.');
      } finally {
        if (active) setLoading(false);
      }
    };

    loadMarketplace();
    return () => { active = false; };
  }, [demoState]);

  const handleAddToCart = async product => {
    if (product.variants?.length) {
      navigate('/product/' + product.productId);
      return;
    }
    try {
      await addToCart(product, 1);
      window.alert(product.productName + ' added to cart.');
    } catch (addError) {
      window.alert(addError.message || 'Unable to add this product.');
    }
  };

  return (
    <MarketplaceHomeView
      header={<DemoCustomerHeader />}
      footer={<CustomerFooter />}
      {...data}
      loading={loading}
      error={error}
      onNavigate={navigate}
      onAddToCart={handleAddToCart}
      onCopyCouponCode={code => navigator.clipboard.writeText(code)}
      showDiscoverStores
    />
  );
}
