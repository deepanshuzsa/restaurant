import { useEffect, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  Bell,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Menu,
  Moon,
  Sun,
  User as UserIcon,
  CheckCheck,
  UtensilsCrossed,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { useToast } from '../../contexts/ToastContext';
import api from '../../api/client';
import Modal from '../common/Modal';

export default function DashboardLayout({ panelClass, panelLabel, navItems = [], children }) {
  const { user, settings, logout, refreshMe } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileModal, setProfileModal] = useState(false);
  const [profileForm, setProfileForm] = useState({ name: user?.name || '', phone: user?.phone || '' });
  const [pwdForm, setPwdForm] = useState({ current_password: '', password: '', password_confirmation: '' });

  const fetchNotifications = async () => {
    try {
      const { data } = await api.get('/notifications');
      setNotifications(data.notifications || []);
      setUnreadCount(data.unread_count || 0);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    fetchNotifications();
    const timer = setInterval(fetchNotifications, 30000);
    return () => clearInterval(timer);
  }, []);

  const markAllRead = async () => {
    await api.post('/notifications/read-all');
    fetchNotifications();
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const saveProfile = async (e) => {
    e.preventDefault();
    try {
      await api.put('/auth/profile', profileForm);
      await refreshMe();
      addToast('Profile updated successfully');
      setProfileModal(false);
    } catch (err) {
      addToast(err?.response?.data?.message || 'Failed to update profile', 'error');
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    try {
      await api.put('/auth/password', pwdForm);
      addToast('Password changed successfully');
      setPwdForm({ current_password: '', password: '', password_confirmation: '' });
    } catch (err) {
      addToast(err?.response?.data?.message || 'Password change failed', 'error');
    }
  };

  return (
    <div className={`erp-shell ${panelClass}`}>
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-lg-none"
          style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1035 }}
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`erp-sidebar ${collapsed ? 'collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}`}>
        <div className="d-flex align-items-center justify-content-between px-3 py-3 border-bottom border-secondary border-opacity-25">
          <div className="d-flex align-items-center gap-2 overflow-hidden">
            <div
              className="rounded-3 d-flex align-items-center justify-content-center flex-shrink-0"
              style={{ width: 38, height: 38, background: 'var(--panel-accent)', color: '#101010' }}
            >
              <UtensilsCrossed size={20} />
            </div>
            {!collapsed && (
              <div className="text-truncate">
                <div className="fw-bold font-display text-truncate" style={{ fontSize: '0.95rem' }}>
                  {settings?.restaurant_name || 'Aurelia Bistro'}
                </div>
                <div className="small text-uppercase" style={{ fontSize: '0.68rem', color: 'var(--panel-accent)', letterSpacing: '0.08em' }}>
                  {panelLabel}
                </div>
              </div>
            )}
          </div>
          <button
            type="button"
            className="btn btn-sm text-light opacity-75 d-none d-lg-inline-flex p-1 border-0"
            onClick={() => setCollapsed((c) => !c)}
          >
            {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>
        </div>

        <nav className="flex-grow-1 overflow-auto py-2">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) => `erp-nav-link ${isActive ? 'active' : ''}`}
            >
              <item.icon size={18} className="flex-shrink-0" />
              {!collapsed && <span className="text-truncate">{item.label}</span>}
            </NavLink>
          ))}
        </nav>

        <div className="p-3 border-top border-secondary border-opacity-25">
          <button
            type="button"
            className="btn btn-sm w-100 d-flex align-items-center justify-content-center gap-2 text-light border-secondary border-opacity-50"
            onClick={handleLogout}
          >
            <LogOut size={15} />
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="erp-main">
        <header className="erp-topbar">
          <div className="d-flex align-items-center gap-2">
            <button
              type="button"
              className="btn btn-sm d-lg-none border"
              style={{ borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}
              onClick={() => setMobileOpen(true)}
            >
              <Menu size={18} />
            </button>
            <span className="erp-badge badge-gold d-none d-sm-inline-flex">{panelLabel}</span>
          </div>

          <div className="d-flex align-items-center gap-2 position-relative">
            <button
              type="button"
              className="btn btn-sm rounded-circle d-flex align-items-center justify-content-center border"
              style={{ width: 36, height: 36, borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}
              onClick={toggleTheme}
              title="Toggle Light/Dark Theme"
            >
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </button>

            {/* Notifications */}
            <div className="position-relative">
              <button
                type="button"
                className="btn btn-sm rounded-circle d-flex align-items-center justify-content-center border position-relative"
                style={{ width: 36, height: 36, borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}
                onClick={() => setNotifOpen((o) => !o)}
              >
                <Bell size={16} />
                {unreadCount > 0 && (
                  <span
                    className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger"
                    style={{ fontSize: '0.62rem' }}
                  >
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div
                  className="erp-card position-absolute end-0 mt-2 shadow-lg overflow-hidden"
                  style={{ width: 320, zIndex: 1050 }}
                >
                  <div className="px-3 py-2 border-bottom d-flex align-items-center justify-content-between">
                    <span className="fw-bold small">Notifications</span>
                    <button type="button" className="btn btn-link btn-sm p-0 text-decoration-none" onClick={markAllRead}>
                      <CheckCheck size={14} className="me-1" /> Mark all read
                    </button>
                  </div>
                  <div style={{ maxHeight: 300, overflowY: 'auto' }}>
                    {notifications.length === 0 ? (
                      <div className="p-3 text-center small text-muted">No notifications</div>
                    ) : (
                      notifications.map((n) => (
                        <div
                          key={n.id}
                          className={`px-3 py-2 border-bottom small ${!n.is_read ? 'fw-medium' : 'opacity-75'}`}
                          style={{ borderColor: 'var(--border-subtle)' }}
                        >
                          <div className="d-flex justify-content-between">
                            <span>{n.title}</span>
                            {!n.is_read && <span className="badge bg-primary rounded-pill">New</span>}
                          </div>
                          <div className="text-muted" style={{ fontSize: '0.78rem' }}>
                            {n.message}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Button */}
            <button
              type="button"
              className="btn btn-sm d-flex align-items-center gap-2 border rounded-pill px-2 py-1"
              style={{ borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}
              onClick={() => {
                setProfileForm({ name: user?.name || '', phone: user?.phone || '' });
                setProfileModal(true);
              }}
            >
              <div
                className="rounded-circle d-flex align-items-center justify-content-center fw-bold"
                style={{
                  width: 28,
                  height: 28,
                  background: 'var(--panel-accent-soft)',
                  color: 'var(--panel-accent)',
                  fontSize: '0.75rem',
                }}
              >
                {user?.name?.charAt(0) || <UserIcon size={14} />}
              </div>
              <span className="small fw-medium d-none d-md-inline">{user?.name}</span>
            </button>
          </div>
        </header>

        <main className="erp-content">{children}</main>
      </div>

      {/* Profile & Password Modal */}
      <Modal open={profileModal} onClose={() => setProfileModal(false)} title="My Profile & Security">
        <form onSubmit={saveProfile} className="mb-4">
          <h6 className="fw-bold mb-3">Profile Details</h6>
          <div className="mb-3">
            <label className="form-label small fw-medium">Full Name</label>
            <input
              className="form-control"
              value={profileForm.name}
              onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
              required
            />
          </div>
          <div className="mb-3">
            <label className="form-label small fw-medium">Phone</label>
            <input
              className="form-control"
              value={profileForm.phone}
              onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
            />
          </div>
          <button type="submit" className="btn btn-erp-primary btn-sm">
            Save Profile
          </button>
        </form>

        <hr />

        <form onSubmit={changePassword}>
          <h6 className="fw-bold mb-3">Change Password</h6>
          <div className="mb-2">
            <label className="form-label small fw-medium">Current Password</label>
            <input
              type="password"
              className="form-control"
              value={pwdForm.current_password}
              onChange={(e) => setPwdForm({ ...pwdForm, current_password: e.target.value })}
              required
            />
          </div>
          <div className="mb-2">
            <label className="form-label small fw-medium">New Password</label>
            <input
              type="password"
              className="form-control"
              value={pwdForm.password}
              onChange={(e) => setPwdForm({ ...pwdForm, password: e.target.value })}
              required
              minLength={8}
            />
          </div>
          <div className="mb-3">
            <label className="form-label small fw-medium">Confirm Password</label>
            <input
              type="password"
              className="form-control"
              value={pwdForm.password_confirmation}
              onChange={(e) => setPwdForm({ ...pwdForm, password_confirmation: e.target.value })}
              required
              minLength={8}
            />
          </div>
          <button type="submit" className="btn btn-outline-secondary btn-sm">
            Update Password
          </button>
        </form>
      </Modal>
    </div>
  );
}
