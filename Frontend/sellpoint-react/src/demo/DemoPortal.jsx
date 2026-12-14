import React, { useEffect, useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useDemo } from './DemoProvider';
import './demo.css';
import DemoThemeToggle from './DemoThemeToggle';
import { ShoppingBag, Store, ShieldCheck } from 'lucide-react';
import SellPointBrand from '../components/SellPointBrand';

const roles = [
  { role: 'Customer', title: 'Customer Demo', description: 'Explore the shopping experience, products, cart and customer workflows.', Icon: ShoppingBag },
  { role: 'Vendor', title: 'Vendor Demo', description: 'Preview the seller workspace and product and order management workflows.', Icon: Store },
  { role: 'Admin', title: 'Admin Demo', description: 'Preview marketplace administration and platform management workflows.', Icon: ShieldCheck }
];

export function DemoPortal() {
  const { session, demoState, beginSession, endSession } = useDemo();
  const [choosingVendor, setChoosingVendor] = useState(false);
  const [selectedVendorId, setSelectedVendorId] = useState('101');
  const navigate = useNavigate();
  const location = useLocation();
  const switchingRole = new URLSearchParams(location.search).get('switchRole') === '1';

  useEffect(() => {
    if (!switchingRole) return;
    if (session) endSession();
    navigate('/demo', { replace: true });
  }, [switchingRole, session, endSession, navigate]);

  if (session && !switchingRole) {
    const destination = session.role === 'Admin' ? '/admin-dashboard' : session.role === 'Vendor' ? '/vendor-dashboard' : '/';
    return <Navigate to={destination} replace />;
  }

  const chooseRole = (role) => {
    if (role === 'Vendor') {
      setChoosingVendor(true);
      return;
    }
    beginSession(role);
    navigate(role === 'Admin' ? '/admin-dashboard' : '/');
  };

  const enterVendorDemo = () => {
    beginSession('Vendor', Number(selectedVendorId));
    navigate('/vendor-dashboard');
  };

  return (
    <main className="demo-shell">
      <section className="demo-panel demo-portal">
        <div className="demo-portal-brand-row"><div className="demo-portal-brand"><SellPointBrand /><span className="demo-brand-badge">DEMO</span></div><DemoThemeToggle /></div>
        <p className="demo-eyebrow">INTERACTIVE PORTFOLIO PREVIEW</p>
        <h1>Explore SellPoint</h1>
        <p className="demo-intro">Choose a role to explore the marketplace. No registration, password, or real payment is required.</p>
        <div className="demo-role-grid">
          {roles.map(item => (
            <button className="demo-role-card" key={item.role} onClick={() => chooseRole(item.role)}>
              <span className="demo-role-icon" aria-hidden="true"><item.Icon size={23} strokeWidth={1.9} /></span>
              <span className="demo-role-title">{item.title}</span>
              <span className="demo-role-description">{item.description}</span>
              <span className="demo-role-action">Continue as {item.role} <span aria-hidden="true">→</span></span>
            </button>
          ))}
        </div>
        {choosingVendor && (
          <div className="demo-vendor-choice">
            <h2>Choose a demo vendor account</h2>
            <p>Explore different application and store states. Vendor access is simulated for this portfolio preview.</p>
            <label htmlFor="demo-vendor-select">Vendor account</label>
            <select id="demo-vendor-select" value={selectedVendorId} onChange={event => setSelectedVendorId(event.target.value)}>
              {demoState.vendors.map(vendor => (
                <option key={vendor.vendorId} value={vendor.vendorId}>
                  {vendor.businessName} — {vendor.status}{vendor.status === 'Approved' && !vendor.isActive ? ' (Suspended)' : ''}
                </option>
              ))}
            </select>
            <button className="demo-secondary-button" onClick={enterVendorDemo}>Continue to vendor dashboard</button>
          </div>
        )}
        <p className="demo-footnote">Demo changes are stored only in this browser and can be reset at any time.</p>
      </section>
    </main>
  );
}
