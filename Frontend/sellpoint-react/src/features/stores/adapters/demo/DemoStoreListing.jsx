import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDemo } from '../../../../demo/DemoProvider';
import { getPublicDemoStores } from '../../../../demo/demoStoreService';
import DemoCustomerHeader from '../../../../demo/DemoCustomerHeader';
import CustomerFooter from '../../../../components/CustomerFooter';
import StoreListingView from '../../views/StoreListingView';

export default function DemoStoreListing() {
  const { demoState } = useDemo();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const stores = useMemo(() => getPublicDemoStores(demoState).filter(store =>
    [store.businessName, store.tagline, store.city].some(value =>
      String(value || '').toLowerCase().includes(search.trim().toLowerCase())
    )
  ), [demoState, search]);
  return <StoreListingView mode="demo" header={<DemoCustomerHeader />} footer={<CustomerFooter />}
    stores={stores} search={search} onSearchChange={setSearch}
    onVisitStore={id => navigate('/store/' + id)} />;
}
