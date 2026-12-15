import React, { useMemo, useState } from 'react';
import { Package, Plus, Pencil, Trash2, Power, Boxes, X } from 'lucide-react';
import { Alert, Button, EmptyState, PageHeading } from '../../../../components/common/ui';
import styles from './VendorProductsView.module.css';

const emptyForm = { productName: '', categoryId: '', description: '', price: '', stockQuantity: '', discountPercent: '0', sku: '', imageUrl: '' };
const money = value => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(value) || 0);

export default function VendorProductsView({
  products = [], categories = [], loading, error, saving = false, mode = 'api',
  vendorEligible = true, onRetry, onSave, onDelete, onToggle, onManageStock,
  onSaveStock, stockProductId, stockDraft = {}, onStockDraftChange, onCloseStock
}) {
  const [formOpen, setFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState('');
  const [search, setSearch] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const demo = mode === 'demo';
  const selectedStockProduct = products.find(item => Number(item.productId) === Number(stockProductId));

  const visibleProducts = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return products;
    return products.filter(product => [product.productName, product.categoryName, product.sku]
      .some(value => String(value || '').toLowerCase().includes(term)));
  }, [products, search]);

  const closeProductForm = () => { setFormOpen(false); setEditingProduct(null); setFormError(''); };
  const openAdd = () => { onCloseStock?.(); setEditingProduct(null); setForm(emptyForm); setFormError(''); setFormOpen(true); };
  const openEdit = product => {
    onCloseStock?.();
    setEditingProduct(product);
    setForm({
      productName: product.productName || '',
      categoryId: String(product.categoryId ?? ''),
      description: product.description || '',
      price: String(product.price ?? ''),
      stockQuantity: String(product.stockQuantity ?? ''),
      discountPercent: String(product.discountPercent ?? 0),
      sku: product.sku || '',
      imageUrl: product.imageUrl || ''
    });
    setFormError('');
    setFormOpen(true);
  };
  const submit = async event => {
    event.preventDefault();
    setFormError('');
    if (!form.productName.trim()) return setFormError('Product name is required.');
    if (!form.categoryId) return setFormError('Choose a category.');
    if (!Number.isFinite(Number(form.price)) || Number(form.price) <= 0) return setFormError('Enter a valid price greater than zero.');
    if (!Number.isInteger(Number(form.stockQuantity)) || Number(form.stockQuantity) < 0) return setFormError('Stock must be a whole number of zero or more.');
    if (!Number.isFinite(Number(form.discountPercent || 0)) || Number(form.discountPercent || 0) < 0 || Number(form.discountPercent || 0) > 90) return setFormError('Discount must be between 0 and 90 percent.');
    setSubmitting(true);
    try {
      await onSave(form, editingProduct);
      setFormOpen(false);
      setEditingProduct(null);
      setForm(emptyForm);
    } catch (err) {
      setFormError(err.message || 'Could not save this product.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className={styles.page}>
      <PageHeading eyebrow="YOUR STORE" title="Product management"
        description={demo ? 'Manage listings, review status and product inventory for your demo store.' : 'Add, update and manage the products listed in your store.'}
        action={<Button onClick={openAdd} disabled={!vendorEligible}><Plus size={17}/> Add product</Button>} />
      {!vendorEligible && <Alert tone="warning" className={styles.notice}>Product management is unavailable until your vendor account is approved and active.</Alert>}
      {error && <Alert tone="danger" className={styles.error} role="alert"><span>{error}</span>{onRetry && <button type="button" onClick={onRetry}>Retry</button>}</Alert>}
      {formOpen && <section className={styles.formPanel} aria-labelledby="product-form-title">
        <div className={styles.panelHeading}><div><h2 id="product-form-title">{editingProduct ? 'Edit product' : 'Add a product'}</h2><p>Fields marked with * are required.</p></div><button type="button" className={styles.iconButton} onClick={closeProductForm} aria-label="Close form"><X size={19}/></button></div>
        {demo && !editingProduct && <p className={styles.reviewNote}>New product submissions are saved as Pending and remain hidden from customers until an admin approves them.</p>}
        {formError && <Alert tone="danger" role="alert">{formError}</Alert>}
        <form onSubmit={submit}>
          <div className={styles.formGrid}>
            <label>Product name *<input required maxLength="150" value={form.productName} onChange={e => setForm({ ...form, productName: e.target.value })}/></label>
            <label>Category *<select required value={form.categoryId} onChange={e => setForm({ ...form, categoryId: e.target.value })}><option value="">Choose category</option>{categories.map(category => <option key={category.categoryId} value={category.categoryId}>{category.categoryName}</option>)}</select>{categories.length === 0 && <small>No active categories are available.</small>}</label>
            <label>Price (USD) *<input required type="number" min="0.01" step="0.01" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })}/></label>
            <label>Stock quantity *<input required type="number" min="0" step="1" disabled={demo && Boolean(editingProduct?.variants?.length)} value={form.stockQuantity} onChange={e => setForm({ ...form, stockQuantity: e.target.value })}/>{demo && editingProduct?.variants?.length > 0 && <small>Stock is calculated from the product options.</small>}</label>
            <label>Discount (%)<input type="number" min="0" max="90" step="0.1" value={form.discountPercent} onChange={e => setForm({ ...form, discountPercent: e.target.value })}/></label>
            <label>SKU (optional)<input maxLength="50" value={form.sku} onChange={e => setForm({ ...form, sku: e.target.value })}/></label>
            <label className={styles.wide}>Image URL<input type="url" maxLength="500" value={form.imageUrl} onChange={e => setForm({ ...form, imageUrl: e.target.value })} placeholder="https://example.com/product.jpg"/></label>
            <label className={styles.wide}>Description<textarea rows="4" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}/></label>
          </div>
          <div className={styles.formActions}><Button type="submit" disabled={submitting || saving || !categories.length}>{submitting || saving ? 'Saving…' : 'Save product'}</Button><Button variant="secondary" onClick={closeProductForm}>Cancel</Button></div>
        </form>
      </section>}
      {demo && selectedStockProduct && <section className={styles.formPanel} aria-labelledby="stock-title">
        <div className={styles.panelHeading}><div><h2 id="stock-title">Manage option inventory</h2><p>{selectedStockProduct.productName} · Total stock updates automatically</p></div><button type="button" className={styles.iconButton} onClick={onCloseStock} aria-label="Close inventory editor"><X size={19}/></button></div>
        <div className={styles.stockGrid}>{selectedStockProduct.variants.map(variant => <label key={variant.variantId}>{variant.variantName}<input type="number" min="0" step="1" value={stockDraft[variant.variantId] ?? variant.stockQuantity} onChange={event => onStockDraftChange(variant.variantId, event.target.value)}/></label>)}</div>
        <p className={styles.stockTotal}>Total available stock: <strong>{selectedStockProduct.variants.reduce((sum, variant) => sum + Number(stockDraft[variant.variantId] ?? variant.stockQuantity), 0)}</strong></p>
        <div className={styles.formActions}><Button onClick={() => onSaveStock(selectedStockProduct.productId)}>Save inventory</Button><Button variant="secondary" onClick={onCloseStock}>Cancel</Button></div>
      </section>}
      <section className={styles.listPanel} aria-label="Your products">
        <div className={styles.listHeading}><div><h2>Your products</h2><p>{products.length} {products.length === 1 ? 'product' : 'products'} in your store</p></div><input className={styles.search} type="search" placeholder="Search products…" value={search} onChange={e => setSearch(e.target.value)} aria-label="Search products"/></div>
        {loading ? <div className={styles.state} role="status">Loading products…</div>
          : visibleProducts.length === 0 ? <EmptyState title={products.length ? 'No matching products' : 'No products yet'} description={products.length ? 'Try another search term.' : 'Add your first product to get started.'} action={!products.length && <Button onClick={openAdd} disabled={!vendorEligible}><Plus size={16}/> Add your first product</Button>}/>
          : <div className={styles.tableWrap}><table className={styles.table}><thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Status</th><th>Actions</th></tr></thead><tbody>
            {visibleProducts.map(product => {
              const moderation = product.moderationStatus || 'Approved';
              const isApproved = moderation === 'Approved';
              const statusLabel = demo ? moderation : (product.isActive ? 'Active' : 'Inactive');
              return <tr key={product.productId}>
                <td><div className={styles.productCell}>{product.imageUrl ? <img src={product.imageUrl} alt="" loading="lazy"/> : <span className={styles.imagePlaceholder}><Package size={18}/></span>}<div><strong>{product.productName}</strong><small>SKU: {product.sku || '—'}</small></div></div></td>
                <td>{product.categoryName || '—'}</td>
                <td className={styles.price}>{money(product.price)}{Number(product.discountPercent) > 0 && <small>{product.discountPercent}% discount</small>}</td>
                <td>{Number(product.stockQuantity) || 0}{Number(product.stockQuantity) <= 5 && <small className={styles.stockWarning}>{Number(product.stockQuantity) === 0 ? 'Out of stock' : 'Low stock'}</small>}{demo && product.variants?.length > 0 && <small>{product.variants.length} options</small>}</td>
                <td><span className={`${styles.status} ${styles[String(statusLabel).toLowerCase()] || ''}`}>{statusLabel}</span>{demo && <small className={styles.statusNote}>{isApproved ? (product.isActive ? 'Public listing active' : 'Paused by vendor') : product.moderationReason || 'Awaiting admin review'}</small>}</td>
                <td><div className={styles.actions}><button type="button" onClick={() => openEdit(product)} disabled={!vendorEligible}><Pencil size={15}/> Edit</button>{demo && product.variants?.length > 0 && isApproved && <button type="button" onClick={() => { closeProductForm(); onManageStock(product); }}><Boxes size={15}/> Stock</button>}{(!demo || isApproved) && <button type="button" onClick={() => onToggle(product)} disabled={!vendorEligible}><Power size={15}/> {product.isActive ? 'Pause' : 'Activate'}</button>}<button type="button" className={styles.danger} onClick={() => { if (window.confirm(demo ? 'Remove this product from your demo store?' : 'Deactivate this product?')) onDelete(product); }} disabled={!vendorEligible}><Trash2 size={15}/> {demo ? 'Delete' : 'Deactivate'}</button></div></td>
              </tr>;
            })}
          </tbody></table></div>}
      </section>

    </main>
  );
}
