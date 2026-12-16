import React from 'react';
import styles from './AdminFilterTabs.module.css';
export default function AdminFilterTabs({ filters = [], selectedValue, onChange, ariaLabel = 'Filter options', className = '' }) {
  return <div className={`${styles.tabs} ${className}`.trim()} role="group" aria-label={ariaLabel}>
    {filters.map(filter => {
      const option = typeof filter === 'string' ? { value: filter, label: filter } : filter;
      const label = option.label ?? option.value;
      const accessibleLabel = Number.isFinite(option.count) ? `${label}, ${option.count}` : label;
      return <button key={option.value} type="button" className={styles.tab} aria-label={accessibleLabel} aria-pressed={selectedValue === option.value} onClick={() => onChange?.(option.value)}>
        <span>{label}</span>
        {Number.isFinite(option.count) && <span className={styles.count}>{option.count}</span>}
      </button>;
    })}
  </div>;
}
