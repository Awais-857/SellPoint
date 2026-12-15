import React, { useMemo, useState } from 'react';
import { Plus, Pencil, Power, Trash2, RefreshCw, X } from 'lucide-react';
import { Alert, Button, EmptyState, PageHeading } from '../../../../components/common/ui';
import styles from './AdminCategoriesView.module.css';

const emptyForm = { categoryName: '', description: '', parentCategoryId: '', imageUrl: '' };

function flattenCategories(categories) {
  const byParent = new Map();
  categories.forEach(category => {
    const parentId = category.parentCategoryId == null ? null : Number(category.parentCategoryId);
    if (!byParent.has(parentId)) byParent.set(parentId, []);
    byParent.get(parentId).push(category);
  });

  const result = [];
  const visited = new Set();
  const visit = (parentId, level) => {
    (byParent.get(parentId) || []).forEach(category => {
      const id = Number(category.categoryId);
      if (visited.has(id)) return;
      visited.add(id);
      result.push({ ...category, level });
      visit(id, level + 1);
    });
  };
  visit(null, 0);

  // Keep orphaned or malformed records visible instead of silently hiding them.
  categories.forEach(category => {
    if (!visited.has(Number(category.categoryId))) {
      visited.add(Number(category.categoryId));
      result.push({ ...category, level: 0, orphaned: category.parentCategoryId != null });
      visit(Number(category.categoryId), 1);
    }
  });
  return result;
}

function getDescendantIds(categories, categoryId) {
  const descendants = new Set();
  const pending = [Number(categoryId)];
  while (pending.length) {
    const current = pending.pop();
    categories.forEach(category => {
      const id = Number(category.categoryId);
      if (Number(category.parentCategoryId) === current && !descendants.has(id)) {
        descendants.add(id);
        pending.push(id);
      }
    });
  }
  return descendants;
}

export default function AdminCategoriesView({
  categories = [], loading = false, error = '', message = '', submitting = false,
  onRetry, onSave, onToggleStatus, onDelete
}) {
  const [showInactive, setShowInactive] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState('');
  const [actionError, setActionError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const visibleCategories = useMemo(
    () => categories.filter(category => showInactive || category.isActive),
    [categories, showInactive]
  );
  const hierarchy = useMemo(() => flattenCategories(visibleCategories), [visibleCategories]);
  const parentOptions = useMemo(() => {
    const excluded = editing == null ? new Set() : new Set([Number(editing), ...getDescendantIds(categories, editing)]);
    return categories.filter(category => category.isActive && !excluded.has(Number(category.categoryId)));
  }, [categories, editing]);
  const parentNames = useMemo(() => new Map(categories.map(category => [Number(category.categoryId), category.categoryName])), [categories]);

  const openAdd = () => {
    setEditing(null);
    setForm(emptyForm);
    setFormError('');
    setShowForm(true);
  };
  const openEdit = category => {
    setEditing(category.categoryId);
    setForm({
      categoryName: category.categoryName || '',
      description: category.description || '',
      parentCategoryId: category.parentCategoryId ?? '',
      imageUrl: category.imageUrl || ''
    });
    setFormError('');
    setShowForm(true);
  };
  const closeForm = () => {
    setShowForm(false);
    setEditing(null);
    setForm(emptyForm);
    setFormError('');
  };
  const toggle = async category => {
    setActionError('');
    try { await onToggleStatus(category); }
    catch (err) { setActionError(err.message || 'The category status could not be updated.'); }
  };
  const submit = async event => {
    event.preventDefault();
    if (!form.categoryName.trim()) {
      setFormError('Category name is required.');
      return;
    }
    try {
      await onSave(form, editing);
      closeForm();
    } catch (err) {
      setFormError(err.message || 'The category could not be saved.');
    }
  };

  return <main className={styles.page}>
    <PageHeading
      eyebrow="CATALOGUE STRUCTURE"
      title="Category management"
      description="Create and maintain the categories used for customer browsing and vendor product listings."
      action={<Button onClick={openAdd}><Plus size={16}/> Add category</Button>}
    />

    <div className={styles.toolbar}>
      <div>
        <strong>{visibleCategories.length}</strong>
        <span>{visibleCategories.length === 1 ? ' category' : ' categories'}</span>
      </div>
      <Button variant="secondary" size="sm" onClick={() => setShowInactive(value => !value)}>
        {showInactive ? 'Show active only' : 'Show inactive too'}
      </Button>
    </div>

    {error && <Alert tone="danger" role="alert">{error} {onRetry && <Button size="sm" variant="secondary" onClick={onRetry}><RefreshCw size={14}/> Retry</Button>}</Alert>}
    {message && <Alert tone="success">{message}</Alert>}
    {actionError && <Alert tone="danger" role="alert">{actionError}</Alert>}

    {loading ? <div className={styles.state} role="status">Loading categories…</div> :
      hierarchy.length === 0 ? <EmptyState title={showInactive ? 'No categories yet' : 'No active categories'} description="Add a category to organise products in the marketplace." action={<Button onClick={openAdd}><Plus size={16}/> Add category</Button>} /> :
      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead><tr><th>Category</th><th>Parent category</th><th>Description</th><th>Products</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>{hierarchy.map(category => <tr key={category.categoryId} className={!category.isActive ? styles.inactive : ''}>
            <td>
              <div className={styles.categoryName} style={{ '--category-level': category.level }}>
                {category.level > 0 && <span className={styles.treeMark} aria-hidden="true">└</span>}
                <span>{category.categoryName}</span>
                {category.orphaned && <small className={styles.orphan}>Parent unavailable</small>}
              </div>
            </td>
            <td>{category.parentCategoryId == null ? '—' : parentNames.get(Number(category.parentCategoryId)) || '—'}</td>
            <td className={styles.description}>{category.description || '—'}</td>
            <td>{Number(category.productCount || 0)}</td>
            <td><span className={category.isActive ? styles.activeBadge : styles.inactiveBadge}>{category.isActive ? 'Active' : 'Inactive'}</span></td>
            <td><div className={styles.actions}>
              <Button size="sm" variant="secondary" onClick={() => openEdit(category)}><Pencil size={14}/> Edit</Button>
              <Button size="sm" variant="secondary" onClick={() => toggle(category)} disabled={submitting}>
                <Power size={14}/>{category.isActive ? 'Deactivate' : 'Activate'}
              </Button>
              {onDelete && <Button size="sm" variant="danger" onClick={() => setDeleteTarget(category)} disabled={submitting || Number(category.productCount || 0) > 0}><Trash2 size={14}/> Delete</Button>}
            </div></td>
          </tr>)}</tbody>
        </table>
      </div>}

    {showForm && <div className={styles.backdrop} onMouseDown={event => { if (event.target === event.currentTarget && !submitting) closeForm(); }}>
      <section className={styles.dialog} role="dialog" aria-modal="true" aria-labelledby="category-form-title">
        <header><div><p className={styles.eyebrow}>CATEGORY DETAILS</p><h2 id="category-form-title">{editing == null ? 'Add category' : 'Edit category'}</h2></div><button type="button" onClick={closeForm} disabled={submitting} aria-label="Close form"><X size={19}/></button></header>
        <form onSubmit={submit}>
          <label>Category name<input required maxLength="100" value={form.categoryName} onChange={event => setForm(current => ({ ...current, categoryName: event.target.value }))}/></label>
          <label>Description<textarea rows="3" maxLength="500" value={form.description} onChange={event => setForm(current => ({ ...current, description: event.target.value }))}/></label>
          <label>Parent category<select value={form.parentCategoryId ?? ''} onChange={event => setForm(current => ({ ...current, parentCategoryId: event.target.value }))}><option value="">No parent category</option>{parentOptions.map(category => <option key={category.categoryId} value={category.categoryId}>{category.categoryName}</option>)}</select></label>
          <label>Image URL<input type="text" maxLength="255" value={form.imageUrl} onChange={event => setForm(current => ({ ...current, imageUrl: event.target.value }))} placeholder="https://example.com/category.jpg"/></label>
          {formError && <Alert tone="danger" role="alert">{formError}</Alert>}
          <footer><Button type="button" variant="secondary" disabled={submitting} onClick={closeForm}>Cancel</Button><Button type="submit" disabled={submitting}>{submitting ? 'Saving…' : 'Save category'}</Button></footer>
        </form>
      </section>
    </div>}

    {deleteTarget && <div className={styles.backdrop} onMouseDown={event => { if (event.target === event.currentTarget && !submitting) setDeleteTarget(null); }}>
      <section className={styles.dialog} role="dialog" aria-modal="true" aria-labelledby="category-delete-title">
        <header><div><p className={styles.eyebrow}>CONFIRM ACTION</p><h2 id="category-delete-title">Deactivate category?</h2></div><button type="button" onClick={() => setDeleteTarget(null)} disabled={submitting} aria-label="Close confirmation"><X size={19}/></button></header>
        <p><strong>{deleteTarget.categoryName}</strong> will be deactivated. It remains in your records and can be activated again later.</p>
        <footer><Button variant="secondary" disabled={submitting} onClick={() => setDeleteTarget(null)}>Cancel</Button><Button variant="danger" disabled={submitting} onClick={async () => { try { await onDelete(deleteTarget); setDeleteTarget(null); } catch (err) { setActionError(err.message || 'Could not deactivate category.'); setDeleteTarget(null); } }}>Confirm deactivation</Button></footer>
      </section>
    </div>}
  </main>;
}
