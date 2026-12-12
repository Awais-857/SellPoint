import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import CustomerHeader from '../../../../components/CustomerHeader';
import CustomerFooter from '../../../../components/CustomerFooter';
import ProductCard from '../../../../components/ProductCard';
import { apiStoreService } from '../../../../services/storeService';
import { apiCatalogService } from '../../../../services/catalogService';
import { addToCart } from '../../../../services/cartHelper';
import StoreDetailView from '../../views/StoreDetailView';

export default function ApiStoreDetail() {
  const { vendorId } = useParams();
  const navigate = useNavigate();
  const [store, setStore] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    Promise.all([
      apiStoreService.getStore(vendorId),
      apiCatalogService.listProducts({ vendorId: Number(vendorId), pageNumber: 1, pageSize: 48, sortBy: 'CreatedDate', sortOrder: 'DESC' })
    ]).then(([storeData, productData]) => {
      if (!storeData) throw new Error('This store is not available.');
      if (active) { setStore(storeData); setProducts(productData.products || []); }
    }).catch(err => { if (active) setError(err.message || 'This store could not be loaded.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [vendorId]);
  const add = async product => {
    try { await addToCart(product, 1); window.alert(product.productName + ' added to cart.'); }
    catch (err) { window.alert(err.message || 'Unable to add this product.'); }
  };
  return <StoreDetailView mode="api" header={<CustomerHeader />} footer={<CustomerFooter />}
    store={store} products={products} loading={loading} error={error}
    onBrowseStores={() => navigate('/stores')} onAddToCart={add} />;
}
