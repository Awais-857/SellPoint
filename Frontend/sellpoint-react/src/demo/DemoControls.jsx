import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { LogOut, RotateCcw, Settings, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useDemo } from './DemoProvider';
import './DemoControls.css';

export default function DemoControls() {
  const [open, setOpen] = useState(false);
  const { session, endSession, resetWorkspace } = useDemo();
  const navigate = useNavigate();

  useEffect(() => {
    if (!open) return undefined;
    const closeOnEscape = event => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', closeOnEscape);
    return () => document.removeEventListener('keydown', closeOnEscape);
  }, [open]);

  const reset = () => {
    const confirmed = window.confirm('Reset all temporary Demo Mode changes and restore the original sample data? This cannot be undone.');
    if (confirmed) {
      resetWorkspace();
      setOpen(false);
    }
  };
  const switchRole = () => {
    setOpen(false);
    endSession();
    navigate('/demo', { replace: true });
  };

  return (
    <div className="demo-controls">
      <button type="button" className="demo-controls-trigger" aria-expanded={open} aria-haspopup="dialog" onClick={() => setOpen(value => !value)}>
        <Settings size={17} aria-hidden="true" /><span>Demo controls</span>
      </button>
      {open && createPortal(
        <div className="demo-controls-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) setOpen(false); }}>
          <section className="demo-controls-panel" role="dialog" aria-modal="true" aria-labelledby="demo-controls-title">
            <header><strong id="demo-controls-title">Demo controls</strong><button type="button" aria-label="Close demo controls" onClick={() => setOpen(false)}><X size={17}/></button></header>
            <p><strong>SellPoint Demo is active.</strong> Your changes use fictional browser data and are isolated from the live API, database, and real accounts.</p>
            <button type="button" onClick={reset}><RotateCcw size={16}/> Reset sample data</button>
            <button type="button" onClick={switchRole}><LogOut size={16}/> Switch demo role</button>
          </section>
        </div>,
        document.body
      )}
    </div>
  );
}
