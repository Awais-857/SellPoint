import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { useDemo } from './DemoProvider';
import { Bell, X } from 'lucide-react';
import { getDemoNotifications, markAllDemoNotificationsRead, markDemoNotificationRead } from './demoNotificationService';
import './demoNotifications.css';

export function DemoNotificationCenter() {
  const { session, demoState, updateDemoState } = useDemo();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const notifications = useMemo(() => getDemoNotifications(demoState, session), [demoState, session]);
  const unreadCount = notifications.filter(item => !item.isRead).length;

  useEffect(() => {
    if (!open) return undefined;
    const closeOnEscape = event => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', closeOnEscape);
    return () => document.removeEventListener('keydown', closeOnEscape);
  }, [open]);

  if (!session) return null;

  const openNotification = notification => {
    updateDemoState(currentState => markDemoNotificationRead(currentState, notification.notificationId, session));
    setOpen(false);
    if (notification.link) navigate(notification.link);
  };

  const markAllRead = () => updateDemoState(currentState => markAllDemoNotificationsRead(currentState, session));

  return (
    <div className="demo-notification-center">
      <button
        className="demo-notification-trigger"
        type="button"
        aria-label={`Notifications, ${unreadCount} unread`}
        title="Notifications"
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => setOpen(value => !value)}
      >
        <Bell aria-hidden="true" size={18} strokeWidth={1.9} />
        {unreadCount > 0 && <span className="demo-notification-count">{unreadCount > 99 ? '99+' : unreadCount}</span>}
      </button>
      {open && createPortal(
        <div className="demo-notification-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) setOpen(false); }}>
          <section className="demo-notification-panel" role="dialog" aria-modal="true" aria-label="Notifications">
            <header>
              <div><h2>Notifications</h2><p>{unreadCount ? `${unreadCount} unread` : 'You are all caught up'}</p></div>
              <div className="demo-notification-header-actions">
                <button type="button" onClick={markAllRead} disabled={!unreadCount}>Mark all read</button>
                <button className="demo-notification-close" type="button" aria-label="Close notifications" onClick={() => setOpen(false)}><X size={17} /></button>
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
        </div>,
        document.body
      )}
    </div>
  );
}
