import React, { useState } from 'react';
import { LogOut, RotateCcw, Settings, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useDemo } from './DemoProvider';
import './DemoControls.css';

export default function DemoControls() {
  const [open, setOpen] = useState(false);
  const { session, endSession, resetWorkspace } = useDemo();
  const navigate = useNavigate();

  const reset = () => {
    const confirmed = window.confirm('Reset all temporary Demo Mode changes and restore the original sample data? This cannot be undone.');
    if (confirmed) {
      resetWorkspace();
      setOpen(false);
    }
  };
  const switchRole = () => {
    endSession();
    navigate('/demo', { replace: true });
  };

  return (
    <div className="demo-controls">
      <button type="button" className="demo-controls-trigger" aria-expanded={open} aria-haspopup="dialog" onClick={() => setOpen(value => !value)}>
        <Settings size={17} aria-hidden="true" /><span>Demo controls</span>
      </button>
      {open && <section className="demo-controls-panel" role="dialog" aria-label="Demo controls">
        <header><strong>Demo controls</strong><button type="button" aria-label="Close demo controls" onClick={() => setOpen(false)}><X size={16}/></button></header>
        <p><strong>SellPoint Demo is active.</strong> Your changes use fictional browser data and are isolated from the live API, database, and real accounts.</p>
        <button type="button" onClick={reset}><RotateCcw size={16}/> Reset sample data</button>
        <button type="button" onClick={switchRole}><LogOut size={16}/> Switch demo role</button>
      </section>}
    </div>
  );
}
