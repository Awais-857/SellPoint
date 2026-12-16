import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../../../../services/api';
import DashboardShell from '../../../../../components/DashboardShell';
import VendorProductsView from '../../views/VendorProductsView';

export default function ApiVendorProducts() {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get('/vendor/products');
      setProducts(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error('Failed to fetch vendor products', err);
      setError('We could not load your products. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  const loadCategories = useCallback(async () => {
    try {
      const response = await api.get('/admin/public/categories');
      setCategories(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error('Failed to fetch product categories', err);
      setError(current => current || 'Product categories could not be loaded. Please retry.');
    }
  }, []);

  useEffect(() => { loadProducts(); loadCategories(); }, [loadProducts, loadCategories]);

  const saveProduct = async (form, editingProduct) => {
    setSaving(true);
    try {
      if (editingProduct) await api.put(`/vendor/products/${editingProduct.productId}`, form);
      else await api.post('/vendor/products', form);
      await loadProducts();
    } catch (err) {
      const message = err.response?.data?.message || 'Could not save this product. Please try again.';
      throw new Error(message, { cause: err });
    } finally {
      setSaving(false);
    }
  };

  const deleteProduct = async product => {
    try {
      await api.delete(`/vendor/products/${product.productId}`);
      await loadProducts();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not deactivate this product. Please try again.');
    }
  };

  const toggleProduct = async product => {
    try {
      await api.put(`/vendor/products/${product.productId}/toggle-status`);
      await loadProducts();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update the product status. Please try again.');
    }
  };

  const signOut = () => { localStorage.clear(); navigate('/login', { replace: true }); };

  return <div className="vendor-dashboard-page">
    <DashboardShell role="vendor" active="products" navigationItems={[
      { key: 'dashboard', label: 'Overview', path: '/vendor-dashboard', icon: 'layout' },
      { key: 'products', label: 'Products', path: '/vendor/products', icon: 'package' },
      { key: 'orders', label: 'Orders', path: '/vendor/orders', icon: 'orders' },
      { key: 'revenue', label: 'Revenue', path: '/vendor/revenue', icon: 'chart' }
    ]} displayName={localStorage.getItem('username') || 'Vendor'}
      accountEmail={localStorage.getItem('userEmail') || ''} onSignOut={signOut}/>
    <VendorProductsView products={products} categories={categories} loading={loading}
      error={error} saving={saving} mode="api" vendorEligible={true}
      onRetry={() => { loadProducts(); loadCategories(); }}
      onSave={saveProduct} onDelete={deleteProduct} onToggle={toggleProduct}/>
  </div>;
}
