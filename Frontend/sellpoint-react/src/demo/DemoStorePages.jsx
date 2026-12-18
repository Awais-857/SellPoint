import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDemo } from './DemoProvider';
import { saveVendorStoreProfile } from './demoStoreService';
import { DEMO_STORE_BANNERS, DEMO_STORE_LOGOS } from './demoImageAssets';
import './demoStore.css';
import { VendorPage } from './DemoVendorPages';

// Backwards-compatible exports for existing public store page imports.
export { default as DemoPublicStoresPage } from '../features/stores/adapters/demo/DemoStoreListing';
export { default as DemoPublicStorePage } from '../features/stores/adapters/demo/DemoStoreDetail';

const emptyProfile = { tagline: '', description: '', logoUrl: '', bannerUrl: '', publicEmail: '', publicPhone: '', city: '', country: '' };
export function DemoVendorStoreProfile() {
  const { session, demoState, updateDemoState } = useDemo();
  const navigate = useNavigate();
  const vendor = demoState.vendors.find(item => item.vendorId === session?.vendorId);
  const [form, setForm] = useState(() => ({ ...emptyProfile, ...(vendor || {}), logoUrl: vendor?.logoUrl || DEMO_STORE_LOGOS[vendor?.vendorId] || '', bannerUrl: vendor?.bannerUrl || DEMO_STORE_BANNERS[vendor?.vendorId] || '' }));
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  if (!vendor) return <VendorPage active="store" eyebrow="VENDOR WORKSPACE" title="Vendor profile unavailable" description="The vendor profile for this demo session could not be found." />;
  const canEdit = vendor.status === 'Approved' && vendor.isActive;
  const update = event => setForm(current => ({ ...current, [event.target.name]: event.target.value }));
  const submit = event => {
    event.preventDefault();
    try { updateDemoState(currentState => saveVendorStoreProfile(currentState, session.vendorId, form)); setMessage('Your public store profile has been saved.'); setError(''); }
    catch (err) { setError(err.message); setMessage(''); }
  };
  return <VendorPage active="store" eyebrow="VENDOR WORKSPACE" title="Public store profile" description="These details appear on your public store page. Use public contact details that customers may see.">
    {!canEdit && <div className="demo-store-notice">Your store is not public while your vendor account is pending, rejected or inactive. Profile editing is available only to approved active vendors.</div>}
    {message && <p className="demo-store-success" role="status">{message}</p>}{error && <p className="demo-store-error" role="alert">{error}</p>}
    <form className="demo-store-profile-form" onSubmit={submit}>
      <label>Store tagline<input name="tagline" maxLength="120" value={form.tagline || ''} onChange={update} disabled={!canEdit} /></label>
      <label>About your store<textarea name="description" maxLength="1500" rows="5" value={form.description || ''} onChange={update} disabled={!canEdit} /></label>
      <label>Logo image URL<input name="logoUrl" type="url" placeholder="https://example.com/logo.png" value={form.logoUrl || ''} onChange={update} disabled={!canEdit} /></label>
      <label>Banner image URL<input name="bannerUrl" type="url" placeholder="https://example.com/banner.jpg" value={form.bannerUrl || ''} onChange={update} disabled={!canEdit} /></label>
      <label>Public contact email<input name="publicEmail" type="email" value={form.publicEmail || ''} onChange={update} disabled={!canEdit} /></label>
      <label>Public phone<input name="publicPhone" maxLength="40" value={form.publicPhone || ''} onChange={update} disabled={!canEdit} /></label>
      <label>City<input name="city" maxLength="80" value={form.city || ''} onChange={update} disabled={!canEdit} /></label>
      <label>Country<input name="country" maxLength="80" value={form.country || ''} onChange={update} disabled={!canEdit} /></label>
      <div className="demo-store-form-actions"><button className="demo-store-primary" disabled={!canEdit}>Save store profile</button><button type="button" onClick={() => navigate('/store/' + vendor.vendorId)}>Preview public store</button></div>
    </form>
  </VendorPage>;
}
