import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../../../../services/api';
import CustomerHeader from '../../../../components/CustomerHeader';
import CustomerFooter from '../../../../components/CustomerFooter';
import CustomerPageLayout from '../../../../components/CustomerPageLayout';
import CustomerOrderConfirmationView from '../../views/CustomerOrderConfirmationView';

export default function ApiOrderConfirmation() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchOrder = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [orderResponse, itemsResponse] = await Promise.all([
        api.get(`/orders/${id}`),
        api.get(`/orders/${id}/items`)
      ]);
      setOrder(orderResponse.data);
      setItems(Array.isArray(itemsResponse.data) ? itemsResponse.data : []);
    } catch (requestError) {
      console.error('Failed to fetch order confirmation', requestError);
      setError(requestError.response?.status === 404
        ? 'This order could not be found.'
        : 'Failed to load order details. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (!localStorage.getItem('token')) {
      navigate('/login', { replace: true });
      return;
    }
    fetchOrder();
  }, [fetchOrder, navigate]);

  return <CustomerPageLayout header={<CustomerHeader />} footer={<CustomerFooter />}>
    <CustomerOrderConfirmationView
      order={order}
      items={items}
      loading={loading}
      error={error}
      onRetry={fetchOrder}
      onViewOrders={() => navigate('/order-history')}
      onContinueShopping={() => navigate('/products')}
    />
  </CustomerPageLayout>;
}
