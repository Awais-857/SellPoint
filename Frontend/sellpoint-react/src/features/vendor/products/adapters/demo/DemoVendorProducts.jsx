import React, { useMemo, useState } from 'react';
import { useDemo } from '../../../../../demo/DemoProvider';
import { DemoDashboardChrome } from '../../../../../demo/DemoDashboardChrome';
import { deleteVendorProduct, getVendorProducts, saveVendorProduct, toggleVendorProduct, updateVendorVariantStock } from '../../../../../demo/demoVendorService';
import VendorProductsView from '../../views/VendorProductsView';

export default function DemoVendorProducts() {
  const { session, demoState, updateDemoState } = useDemo();
  const [error, setError] = useState('');
  const [stockProductId, setStockProductId] = useState(null);
  const [stockDraft, setStockDraft] = useState({});
  const vendorId = session?.vendorId;
  const vendor = demoState.vendors.find(item => Number(item.vendorId) === Number(vendorId));
  const products = useMemo(() => getVendorProducts(demoState, vendorId), [demoState, vendorId]);
  const categories = useMemo(() => demoState.categories.filter(item => item.isActive), [demoState.categories]);
  const vendorEligible = Boolean(vendor && vendor.status === 'Approved' && vendor.isActive);

  const saveProduct = form => {
    try {
      updateDemoState(current => saveVendorProduct(current, vendorId, form, null));
      setError('');
    } catch (err) {
      throw new Error(err.message || 'Could not save this product.', { cause: err });
    }
  };

  const updateProduct = (form, product) => {
    try {
      updateDemoState(current => saveVendorProduct(current, vendorId, form, product.productId));
      setError('');
    } catch (err) {
      throw new Error(err.message || 'Could not save this product.', { cause: err });
    }
  };

  const save = (form, product) => product ? updateProduct(form, product) : saveProduct(form);

  const remove = product => {
    try {
      updateDemoState(current => deleteVendorProduct(current, vendorId, product.productId));
      setError('');
      if (Number(stockProductId) === Number(product.productId)) setStockProductId(null);
    } catch (err) {
      setError(err.message || 'Could not remove this product.');
    }
  };

  const toggle = product => {
    try {
      updateDemoState(current => toggleVendorProduct(current, vendorId, product.productId));
      setError('');
    } catch (err) {
      setError(err.message || 'Could not update this product.');
    }
  };

  const manageStock = product => {
    setStockProductId(product.productId);
    setStockDraft(Object.fromEntries((product.variants || []).map(variant => [variant.variantId, String(variant.stockQuantity)])));
  };

  const saveStock = productId => {
    try {
      updateDemoState(current => updateVendorVariantStock(current, vendorId, productId, stockDraft));
      setStockProductId(null);
      setStockDraft({});
      setError('');
    } catch (err) {
      setError(err.message || 'Could not update option inventory.');
    }
  };

  return <div className="vendor-dashboard-page">
    <DemoDashboardChrome role="vendor" active="products"/>
    <VendorProductsView products={products} categories={categories} loading={false}
      error={error} mode="demo" vendorEligible={vendorEligible}
      onSave={save} onDelete={remove} onToggle={toggle}
      onManageStock={manageStock} onSaveStock={saveStock}
      stockProductId={stockProductId} stockDraft={stockDraft}
      onStockDraftChange={(variantId, value) => setStockDraft(current => ({ ...current, [variantId]: value }))}
      onCloseStock={() => { setStockProductId(null); setStockDraft({}); }}/>
  </div>;
}
