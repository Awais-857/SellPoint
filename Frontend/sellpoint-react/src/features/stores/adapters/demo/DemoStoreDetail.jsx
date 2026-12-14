import React, { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useDemo } from '../../../../demo/DemoProvider';
import { addToCart } from '../../../../services/demoCartService';
import { getPublicDemoStore, getPublicDemoStoreProducts, getPublicDemoStoreReviews } from '../../../../demo/demoStoreService';
import DemoCustomerHeader from '../../../../demo/DemoCustomerHeader';
import CustomerFooter from '../../../../components/CustomerFooter';
import StoreDetailView from '../../views/StoreDetailView';

export default function DemoStoreDetail() {
  const { vendorId } = useParams();
  const navigate = useNavigate();
  const { demoState } = useDemo();
  const store = getPublicDemoStore(demoState, vendorId);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);
  const result = useMemo(() => getPublicDemoStoreProducts(demoState, vendorId, {
    search, categoryId: category, sortBy: sort, page, pageSize: 9
  }), [demoState, vendorId, search, category, sort, page]);
  const reviews = getPublicDemoStoreReviews(demoState, vendorId);
  const add = async product => {
    if (product.variants && product.variants.length) { navigate('/product/' + product.productId); return; }
    try { await addToCart(product, 1); window.alert(product.productName + ' added to cart.'); }
    catch (err) { window.alert(err.message || 'Unable to add this product.'); }
  };
  return <StoreDetailView mode="demo" header={<DemoCustomerHeader />} footer={<CustomerFooter />}
    store={store} products={result.products} result={result} reviews={reviews}
    search={search} category={category} sort={sort} page={page}
    onSearchChange={value => { setSearch(value); setPage(1); }}
    onCategoryChange={value => { setCategory(value); setPage(1); }}
    onSortChange={value => { setSort(value); setPage(1); }}
    onPageChange={setPage} onBrowseStores={() => navigate('/stores')} onAddToCart={add} />;
}
