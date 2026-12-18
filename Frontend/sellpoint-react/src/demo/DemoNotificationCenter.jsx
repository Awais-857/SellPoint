import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDemo } from './DemoProvider';
import { Bell, X } from 'lucide-react';
import { getDemoNotifications, markAllDemoNotificationsRead, markDemoNotificationRead } from './demoNotificationService';
import './demoNotifications.css';

export function DemoNotificationCenter() {
  const { session, demoState, updateDemoState } = useDemo();
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const panelRef = useRef(null);
  const closeButtonRef = useRef(null);
  const returnFocusRef = useRef(false);
  const navigate = useNavigate();
  const notifications = useMemo(() => getDemoNotifications(demoState, session), [demoState, session]);
  const unreadCount = notifications.filter(item => !item.isRead).length;

  useEffect(() => {
    if (!open) return undefined;
    const closeOnOutsideClick = event => {
      if (!rootRef.current?.contains(event.target)) {
        returnFocusRef.current = false;
        setOpen(false);
      }
    };
    const handleKeys = event => {
      if (event.key === 'Escape') {
        event.preventDefault();
        returnFocusRef.current = true;
        setOpen(false);
        return;
      }
      if (event.key !== 'Tab') return;
      const focusable = Array.from(panelRef.current?.querySelectorAll('button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])') || []);
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && (document.activeElement === first || !panelRef.current?.contains(document.activeElement))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !panelRef.current?.contains(document.activeElement))) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('pointerdown', closeOnOutsideClick);
    document.addEventListener('keydown', handleKeys);
    closeButtonRef.current?.focus();
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsideClick);
      document.removeEventListener('keydown', handleKeys);
      if (returnFocusRef.current && triggerRef.current?.isConnected) triggerRef.current.focus();
      returnFocusRef.current = false;
    };
  }, [open]);

  if (!session) return null;

  const openNotification = notification => {
    updateDemoState(currentState => markDemoNotificationRead(currentState, notification.notificationId, session));
    setOpen(false);
    if (notification.link) navigate(notification.link);
  };

  const markAllRead = () => updateDemoState(currentState => markAllDemoNotificationsRead(currentState, session));

  return (
    <div className="demo-notification-center" ref={rootRef}>
      <button
        ref={triggerRef}
        className="demo-notification-trigger"
        type="button"
        aria-label={`Notifications, ${unreadCount} unread`}
        title="Notifications"
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-controls="demo-notification-panel"
        onClick={() => setOpen(value => !value)}
      >
        <span className="sp-customer-action-icon">
          <Bell aria-hidden="true" size={18} strokeWidth={1.9} />
          {unreadCount > 0 && <span className="demo-notification-count">{unreadCount > 99 ? '99+' : unreadCount}</span>}
        </span>
      </button>
      {open && (
        <section id="demo-notification-panel" ref={panelRef} className="demo-notification-panel" role="dialog" aria-modal="false" aria-label="Notifications">
          <header>
            <div><h2>Notifications</h2><p>{unreadCount ? `${unreadCount} unread` : 'You are all caught up'}</p></div>
            <div className="demo-notification-header-actions">
              <button type="button" onClick={markAllRead} disabled={!unreadCount}>Mark all read</button>
              <button ref={closeButtonRef} className="demo-notification-close" type="button" aria-label="Close notifications" onClick={() => { returnFocusRef.current = true; setOpen(false); }}><X size={17} /></button>
            </div>
          </header>
          <div className="demo-notification-list">
            {notifications.length === 0 ? <p className="demo-notification-empty">No notifications yet. Marketplace activity will appear here.</p> :
              notifications.map(item => <button type="button" key={item.notificationId} className={`demo-notification-item ${item.isRead ? 'read' : 'unread'}`} onClick={() => openNotification(item)}>
                <span className="demo-notification-dot" aria-hidden="true" />
                <span className="demo-notification-copy"><strong>{item.title}</strong><span>{item.message}</span><small>{new Date(item.createdAt).toLocaleString()}</small></span>
              </button>)}
          </div>
        </section>
      )}
    </div>
  );
}
