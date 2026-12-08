import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Info } from 'lucide-react';
import { useDemo } from '../demo/DemoProvider';

export function DemoModeBanner() {
  const navigate = useNavigate();
  const { resetWorkspace } = useDemo();

  const handleReset = (e) => {
    e.preventDefault();
    if (
      window.confirm(
        'This will reset all demo data to the original sample data. This action cannot be undone. Continue?'
      )
    ) {
      resetWorkspace();
      window.location.reload();
    }
  };

  return (
    <div
      role="status"
      aria-label="Demo mode notice"
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '12px',
        padding: '10px 20px',
        backgroundColor: 'var(--sp-color-primary-soft, #dbeafe)',
        color: 'var(--sp-color-text, #0f172a)',
        borderBottom: '1px solid var(--sp-color-border, #e2e8f0)',
        fontSize: 'var(--sp-text-sm, 13px)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <Info
          size={16}
          aria-hidden="true"
          style={{ color: 'var(--sp-color-primary, #2563eb)', flexShrink: 0 }}
        />
        <span>
          <strong>SellPoint Demo Mode:</strong> Data is fictional and changes are temporary. Orders and checkout are simulated.
        </span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', fontWeight: 600 }}>
        <a
          href="/demo"
          onClick={(e) => {
            e.preventDefault();
            navigate('/demo');
          }}
          style={{ color: 'var(--sp-color-primary, #2563eb)', textDecoration: 'none' }}
        >
          Switch Role
        </a>
        <a
          href="#reset-demo"
          onClick={handleReset}
          style={{ color: 'var(--sp-color-danger, #b91c1c)', textDecoration: 'none' }}
        >
          Reset Demo
        </a>
      </div>
    </div>
  );
}

export default DemoModeBanner;
