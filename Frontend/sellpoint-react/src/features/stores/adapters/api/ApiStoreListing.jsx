import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import CustomerHeader from '../../../../components/CustomerHeader';
import CustomerFooter from '../../../../components/CustomerFooter';
import { apiStoreService } from '../../../../services/storeService';
import StoreListingView from '../../views/StoreListingView';

export default function ApiStoreListing() {
  const navigate = useNavigate();
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    apiStoreService.getStores()
      .then(data => { if (active) setStores(data || []); })
      .catch(() => { if (active) setError('Stores could not be loaded. Please try again.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);
  return <StoreListingView mode="api" header={<CustomerHeader />} footer={<CustomerFooter />}
    stores={stores} loading={loading} error={error} onVisitStore={id => navigate('/store/' + id)} />;
}
