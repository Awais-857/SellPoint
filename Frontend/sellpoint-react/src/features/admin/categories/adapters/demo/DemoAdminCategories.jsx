import React, { useMemo, useState } from 'react';
import { useDemo } from '../../../../../demo/DemoProvider';
import { DemoDashboardChrome } from '../../../../../demo/DemoDashboardChrome';
import { saveAdminCategory, toggleCategoryActive } from '../../../../../demo/demoAdminService';
import AdminCategoriesView from '../../views/AdminCategoriesView';

export default function DemoAdminCategories() {
  const { demoState, updateDemoState } = useDemo();
  const [message, setMessage] = useState('');
  const categories = useMemo(() => demoState.categories.map(category => ({
    ...category,
    productCount: demoState.products.filter(product =>
      Number(product.categoryId) === Number(category.categoryId) && product.isActive
    ).length
  })), [demoState.categories, demoState.products]);

  const save = (values, categoryId) => {
    try {
      updateDemoState(current => saveAdminCategory(current, values, categoryId));
      setMessage(categoryId == null ? 'Category created successfully.' : 'Category updated successfully.');
      return Promise.resolve();
    } catch (error) { return Promise.reject(error); }
  };
  const toggle = category => {
    try {
      updateDemoState(current => toggleCategoryActive(current, category.categoryId));
      setMessage(`Category ${category.isActive ? 'deactivated' : 'activated'} successfully.`);
      return Promise.resolve();
    } catch (error) { return Promise.reject(error); }
  };

  return <div className="demo-admin-page">
    <DemoDashboardChrome role="admin" active="categories"/>
    <section className="sp-admin-content">
      <AdminCategoriesView categories={categories} loading={false} message={message} onSave={save} onToggleStatus={toggle}/>
    </section>
  </div>;
}
