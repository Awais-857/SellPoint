import React, { useEffect, useRef, useState } from 'react';
import { LogOut, RotateCcw, Settings } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useDemo } from './DemoProvider';
import './DemoControls.css';

export default function DemoControls() {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const menuRef = useRef(null);
  const { endSession, resetWorkspace } = useDemo();
  const navigate = useNavigate();

  useEffect(() => {
    if (!open) return undefined;

    menuRef.current?.querySelector('button')?.focus();

    const closeOnOutsideClick = event => {
      if (rootRef.current && !rootRef.current.contains(event.target)) setOpen(false);
    };
    const handleMenuKeys = event => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setOpen(false);
        triggerRef.current?.focus();
        return;
      }

      if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
      const items = Array.from(menuRef.current?.querySelectorAll('[role="menuitem"]') || []);
      if (!items.length) return;
      event.preventDefault();
      const current = items.indexOf(document.activeElement);
      const next = event.key === 'Home' ? 0
        : event.key === 'End' ? items.length - 1
          : event.key === 'ArrowDown' ? (current + 1) % items.length
            : (current <= 0 ? items.length - 1 : current - 1);
      items[next].focus();
    };

    document.addEventListener('pointerdown', closeOnOutsideClick);
    document.addEventListener('keydown', handleMenuKeys);
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsideClick);
      document.removeEventListener('keydown', handleMenuKeys);
    };
  }, [open]);

  const closeMenu = () => setOpen(false);

  const reset = () => {
    const confirmed = window.confirm('Reset all temporary Demo Mode changes and restore the original sample data? This cannot be undone.');
    if (!confirmed) return;
    resetWorkspace();
    closeMenu();
    triggerRef.current?.focus();
  };

  const switchRole = () => {
    closeMenu();
    endSession();
    navigate('/demo', { replace: true });
  };

  return (
    <div className="demo-controls" ref={rootRef}>
      <button
        ref={triggerRef}
        type="button"
        className="demo-controls-trigger"
        aria-label="Demo controls"
        aria-expanded={open}
        aria-haspopup="menu"
        aria-controls="demo-controls-menu"
        onClick={() => setOpen(value => !value)}
      >
        <Settings size={17} aria-hidden="true" />
        <span>Demo</span>
      </button>
      {open && (
        <div className="demo-controls-menu" id="demo-controls-menu" role="menu" aria-label="Demo controls" ref={menuRef}>
          <button type="button" role="menuitem" onClick={reset}>
            <RotateCcw size={16} aria-hidden="true" />
            <span>Reset sample data</span>
          </button>
          <button type="button" role="menuitem" onClick={switchRole}>
            <LogOut size={16} aria-hidden="true" />
            <span>Switch demo role</span>
          </button>
        </div>
      )}
    </div>
  );
}
