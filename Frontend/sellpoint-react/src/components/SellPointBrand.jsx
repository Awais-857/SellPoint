import React from 'react';
import './SellPointBrand.css';

export default function SellPointBrand({ className = '' }) {
  return (
    <span className={`sp-brand-lockup ${className}`.trim()} aria-hidden="true">
      <span className="sp-brand-mark">S</span>
      <span className="sp-brand-wordmark">SellPoint</span>
    </span>
  );
}
