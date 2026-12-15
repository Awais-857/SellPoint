import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../../../../services/api';
import DashboardShell from '../../../../../components/DashboardShell';
import AdminCategoriesView from '../../views/AdminCategoriesView';

const navigationItems = [
  { key: 'dashboard', label: 'Overview', path: '/admin-dashboard', icon: 'layout' },
  { key: 'vendors', label: 'Vendors', path: '/admin/vendors', icon: 'users' },
  { key: 'categories', label: 'Categories', path: '/admin/categories', icon: 'grid' },
  { key: 'orders', label: 'Orders', path: '/admin/orders', icon: 'orders' },
  { key: 'disputes', label: 'Disputes', path: '/admin/disputes', icon: 'scale' },
  { key: 'reviews', label: 'Reviews', path: '/admin/reviews', icon: 'star' },
  { key: 'reports', label: 'Reports', path: '/admin/reports', icon: 'chart' }
];

export default function ApiAdminCategories() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const loadCategories = useCallback(async (includeInactive = true) => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get(`/admin/categories?includeInactive=${includeInactive}`);
      setCategories(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      if (err.response?.status === 401) {
        setError('Your session has expired. Please sign in again.');
        navigate('/login', { replace: true });
      } else if (err.response?.status === 403) {
        setError('You do not have permission to manage categories.');
      } else {
        setError(err.response?.data?.message || 'We could not load categories. Please try again.');
      }
    } finally { setLoading(false); }
  }, [navigate]);

  useEffect(() => { loadCategories(true); }, [loadCategories]);

  const runAction = async (action, successMessage) => {
    setSubmitting(true);
    setError('');
    setMessage('');
    try {
      await action();
      setMessage(successMessage);
      await loadCategories(true);
    } catch (err) {
      throw new Error(err.response?.data?.message || err.response?.data?.title || 'The category action could not be completed.');
    } finally { setSubmitting(false); }
  };

  const save = (values, categoryId) => {
    const payload = {
      categoryName: values.categoryName.trim(),
      description: values.description.trim() || null,
      parentCategoryId: values.parentCategoryId === '' || values.parentCategoryId == null ? null : Number(values.parentCategoryId),
      imageUrl: values.imageUrl.trim() || null
    };
    return runAction(
      () => categoryId == null
        ? api.post('/admin/categories', payload)
        : api.put(`/admin/categories/${categoryId}`, payload),
      categoryId == null ? 'Category created successfully.' : 'Category updated successfully.'
    );
  };

  const toggle = category => runAction(
    () => api.put(`/admin/categories/${category.categoryId}/toggle-status`),
    `Category ${category.isActive ? 'deactivated' : 'activated'} successfully.`
  );

  // The API's existing DELETE endpoint is a soft deactivation, not a permanent deletion.
  const deactivate = category => runAction(
    () => api.delete(`/admin/categories/${category.categoryId}`),
    'Category deactivated successfully.'
  );

  const signOut = () => { localStorage.clear(); navigate('/login', { replace: true }); };

  return <div className="demo-admin-page">
    <DashboardShell role="admin" active="categories" displayName={localStorage.getItem('username') || 'Admin'} accountEmail={localStorage.getItem('userEmail') || ''} navigationItems={navigationItems} onSignOut={signOut}/>
    <section className="sp-admin-content">
      <AdminCategoriesView categories={categories} loading={loading} submitting={submitting} error={error} message={message} onRetry={() => loadCategories(true)} onSave={save} onToggleStatus={toggle} onDelete={deactivate}/>
    </section>
  </div>;
}
