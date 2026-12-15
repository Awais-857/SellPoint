import React, { useEffect, useId, useRef } from 'react';
import './ui.css';

export function Button({ variant = 'primary', size = 'md', className = '', type = 'button', children, ...props }) {
  return <button type={type} className={`sp-button sp-button-${variant} sp-button-${size} ${className}`.trim()} {...props}>{children}</button>;
}

export function Card({ className = '', children, ...props }) {
  return <section className={`sp-card ${className}`.trim()} {...props}>{children}</section>;
}

export function Alert({ tone = 'info', className = '', children, ...props }) {
  return <div role="status" className={`sp-alert sp-alert-${tone} ${className}`.trim()} {...props}>{children}</div>;
}

export function EmptyState({ title, description, action, className = '' }) {
  return <div className={`sp-empty-state ${className}`.trim()}><strong>{title}</strong>{description && <p>{description}</p>}{action}</div>;
}

export function PageHeading({ eyebrow, title, description, action }) {
  return <div className="sp-page-heading"><div>{eyebrow && <p className="sp-page-eyebrow">{eyebrow}</p>}<h1>{title}</h1>{description && <p className="sp-page-description">{description}</p>}</div>{action && <div className="sp-page-action">{action}</div>}</div>;
}

export function DataTable({ columns, rows, rowKey = 'id', emptyMessage = 'No records found.', className = '' }) {
  if (!rows.length) return <EmptyState title={emptyMessage} />;
  return <div className="sp-table-wrap"><table className={`sp-table ${className}`.trim()}><thead><tr>{columns.map(column => <th key={column.key}>{column.label}</th>)}</tr></thead><tbody>{rows.map((row,index) => <tr key={row[rowKey] ?? index}>{columns.map(column => <td key={column.key}>{column.render ? column.render(row) : row[column.key]}</td>)}</tr>)}</tbody></table></div>;
}


/**
 * Native modal dialog shared by feature views.
 * The browser manages modal focus and Escape handling.
 */
export function Dialog({ title, eyebrow, onClose, closeDisabled = false, children, className = '' }) {
  const dialogRef = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return undefined;
    if (!dialog.open) {
      if (typeof dialog.showModal === 'function') dialog.showModal();
      else dialog.setAttribute('open', '');
    }
    return () => {
      if (dialog.open) {
        if (typeof dialog.close === 'function') dialog.close();
        else dialog.removeAttribute('open');
      }
    };
  }, []);

  const requestClose = () => {
    if (!closeDisabled) onClose?.();
  };

  return (
    <dialog
      ref={dialogRef}
      className={`sp-dialog ${className}`.trim()}
      aria-labelledby={titleId}
      onCancel={event => {
        event.preventDefault();
        requestClose();
      }}
      onClick={event => {
        if (event.target === dialogRef.current) requestClose();
      }}
    >
      <header className="sp-dialog-header">
        <div>
          {eyebrow && <p className="sp-dialog-eyebrow">{eyebrow}</p>}
          <h2 id={titleId}>{title}</h2>
        </div>
        <button type="button" className="sp-dialog-close" onClick={requestClose} disabled={closeDisabled} aria-label="Close dialog">×</button>
      </header>
      {children}
    </dialog>
  );
}
