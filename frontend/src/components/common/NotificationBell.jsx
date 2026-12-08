import { useEffect, useRef, useState } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import api from '../../api/client';
import { useToast } from '../../contexts/ToastContext';

export default function NotificationBell({ accentColor = '#E7C98B' }) {
  const { addToast } = useToast();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [open, setOpen] = useState(false);
  const lastTopIdRef = useRef(null);
  const wrapRef = useRef(null);

  const fetchNotifications = async (notifyNew = false) => {
    try {
      const { data } = await api.get('/notifications');
      const list = data.notifications || [];
      const top = list[0];
      if (notifyNew && top && !top.is_read && lastTopIdRef.current && top.id !== lastTopIdRef.current) {
        addToast(`${top.title || 'Notification'}: ${top.message}`, 'info');
      }
      if (top) lastTopIdRef.current = top.id;
      setNotifications(list);
      setUnreadCount(data.unread_count || 0);
    } catch {
      // non-fatal
    }
  };

  useEffect(() => {
    fetchNotifications(false);
    const timer = setInterval(() => fetchNotifications(true), 15000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const onOutside = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  const markAllRead = async () => {
    try {
      await api.post('/notifications/read-all');
      fetchNotifications(false);
    } catch {
      // non-fatal
    }
  };

  return (
    <div className="position-relative" ref={wrapRef}>
      <button
        type="button"
        className="btn btn-sm text-light position-relative d-inline-flex align-items-center justify-content-center"
        style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.14)', minWidth: 34, height: 31 }}
        onClick={() => setOpen((o) => !o)}
        title="Notifications"
        aria-label="Notifications"
      >
        <Bell size={15} />
        {unreadCount > 0 && (
          <span
            className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger"
            style={{ fontSize: '0.6rem', padding: '0.2rem 0.38rem' }}
          >
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div
          className="position-absolute end-0 mt-2 rounded-4 shadow-lg overflow-hidden"
          style={{
            width: 310,
            background: '#141824',
            border: '1px solid rgba(255,255,255,0.14)',
            color: '#FAF8F3',
            zIndex: 1055,
          }}
        >
          <div
            className="px-3 py-2.5 d-flex align-items-center justify-content-between border-bottom"
            style={{ borderColor: 'rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.03)' }}
          >
            <span className="small fw-bold">Notifications ({unreadCount})</span>
            {unreadCount > 0 && (
              <button
                type="button"
                className="btn btn-link btn-sm p-0 text-decoration-none d-inline-flex align-items-center gap-1"
                style={{ color: accentColor, fontSize: '0.75rem' }}
                onClick={markAllRead}
              >
                <CheckCheck size={13} /> Mark all read
              </button>
            )}
          </div>
          <div style={{ maxHeight: 300, overflowY: 'auto' }}>
            {notifications.length === 0 ? (
              <div className="p-4 text-center small" style={{ color: '#9CA3AF' }}>
                No notifications yet.
              </div>
            ) : (
              notifications.slice(0, 10).map((n) => (
                <div
                  key={n.id}
                  className="px-3 py-2.5 border-bottom"
                  style={{
                    borderColor: 'rgba(255,255,255,0.07)',
                    background: n.is_read ? 'transparent' : 'rgba(255,255,255,0.05)',
                  }}
                >
                  <div className="small fw-semibold" style={{ color: '#FFFFFF' }}>{n.title || n.type}</div>
                  <div style={{ fontSize: '0.76rem', color: '#CBD5E1' }}>{n.message}</div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
