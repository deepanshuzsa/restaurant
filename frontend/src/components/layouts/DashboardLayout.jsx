import { useEffect, useMemo, useRef, useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Menu,
  Moon,
  Sun,
  User as UserIcon,
  CheckCheck,
  UtensilsCrossed,
  Search,
  Sparkles,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { useToast } from '../../contexts/ToastContext';
import api from '../../api/client';
import Modal from '../common/Modal';

export default function DashboardLayout({ panelClass, panelLabel, navItems = [], quickActions = null, children }) {
  const { user, settings, logout, refreshMe } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsedGroups, setCollapsedGroups] = useState({});
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileModal, setProfileModal] = useState(false);
  const [navSearch, setNavSearch] = useState('');
  const [profileForm, setProfileForm] = useState({ name: user?.name || '', phone: user?.phone || '' });
  const [pwdForm, setPwdForm] = useState({ current_password: '', password: '', password_confirmation: '' });
  const notifRef = useRef(null);

  const toggleGroup = (name) => {
    setCollapsedGroups((prev) => ({ ...prev, [name]: !prev[name] }));
  };

  useEffect(() => {
    const onOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    };
    const onEsc = (e) => {
      if (e.key === 'Escape') setNotifOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onEsc);
    };
  }, []);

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
    navigate('/manager');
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

  // Group nav items if `group` property is present
  const groupedNav = useMemo(() => {
    const q = navSearch.trim().toLowerCase();
    const items = q ? navItems.filter((i) => i.label.toLowerCase().includes(q)) : navItems;
    const groups = [];
    items.forEach((item) => {
      const gName = item.group || 'Navigation';
      let group = groups.find((g) => g.name === gName);
      if (!group) {
        group = { name: gName, items: [] };
        groups.push(group);
      }
      group.items.push(item);
    });
    return groups;
  }, [navItems, navSearch]);

  const activeNav = navItems.find((n) => location.pathname.startsWith(n.to));

  return (
    <div className={`erp-shell ${panelClass}`}>
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-lg-none"
          style={{ backgroundColor: 'rgba(9, 11, 16, 0.6)', backdropFilter: 'blur(3px)', zIndex: 1035 }}
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`erp-sidebar ${collapsed ? 'collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}`}>
        {/* Brand Header */}
        <div
          className="d-flex align-items-center justify-content-between px-3 py-3 border-bottom"
          style={{ borderColor: 'rgba(255,255,255,0.08)', minHeight: 70 }}
        >
          <div className="d-flex align-items-center gap-2.5 overflow-hidden">
            <div
              className="rounded-3 d-flex align-items-center justify-content-center flex-shrink-0 shadow-sm"
              style={{
                width: 40,
                height: 40,
                background: 'var(--panel-accent)',
                color: 'var(--panel-accent-text)',
              }}
            >
              <UtensilsCrossed size={20} />
            </div>
            {!collapsed && (
              <div className="text-truncate">
                <div className="fw-bold font-display text-truncate" style={{ fontSize: '0.88rem', color: '#FAF8F3' }}>
                  {settings?.restaurant_name || 'Aurelia Bistro'}
                </div>
                <div
                  className="fw-semibold text-uppercase d-flex align-items-center gap-1"
                  style={{ fontSize: '0.65rem', color: 'var(--panel-accent)', letterSpacing: '0.1em' }}
                >
                  <Sparkles size={10} /> {panelLabel}
                </div>
              </div>
            )}
          </div>
          <button
            type="button"
            className="btn btn-sm text-light opacity-75 d-none d-lg-inline-flex p-1 border-0"
            onClick={() => setCollapsed((c) => !c)}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>
        </div>

        {/* Navigation Groups */}
        <nav className="flex-grow-1 overflow-auto py-2">
          {groupedNav.map((group, gIdx) => {
            const isGroupCollapsed = Boolean(collapsedGroups[group.name]) && !navSearch.trim();
            return (
              <div key={group.name} className={gIdx > 0 ? 'mt-1' : ''}>
                {!collapsed && groupedNav.length > 1 && (
                  <button
                    type="button"
                    onClick={() => toggleGroup(group.name)}
                    className="erp-nav-group-label w-100 border-0 bg-transparent d-flex align-items-center justify-content-between text-start"
                    style={{ cursor: 'pointer' }}
                  >
                    <span>{group.name}</span>
                    <ChevronDown
                      size={12}
                      style={{
                        transform: isGroupCollapsed ? 'rotate(-90deg)' : 'rotate(0deg)',
                        transition: 'transform 180ms ease',
                      }}
                    />
                  </button>
                )}
                <AnimatePresence initial={false}>
                  {(!isGroupCollapsed || collapsed) && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.18 }}
                      style={{ overflow: 'hidden' }}
                    >
                      {group.items.map((item) => (
                        <NavLink
                          key={item.to}
                          to={item.to}
                          onClick={() => setMobileOpen(false)}
                          title={collapsed ? item.label : undefined}
                          className={({ isActive }) => `erp-nav-link ${isActive ? 'active' : ''}`}
                        >
                          <item.icon size={18} className="flex-shrink-0" />
                          {!collapsed && <span className="text-truncate">{item.label}</span>}
                        </NavLink>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </nav>

        {/* Sidebar Footer: User Card + Sign Out */}
        <div className="p-3 border-top" style={{ borderColor: 'rgba(255,255,255,0.08)' }}>
          {!collapsed && (
            <div
              className="d-flex align-items-center gap-2.5 p-2 rounded-3 mb-2"
              style={{ background: 'rgba(255,255,255,0.045)', cursor: 'pointer' }}
              onClick={() => {
                setProfileForm({ name: user?.name || '', phone: user?.phone || '' });
                setProfileModal(true);
              }}
            >
              <div
                className="rounded-circle d-flex align-items-center justify-content-center fw-bold flex-shrink-0"
                style={{
                  width: 34,
                  height: 34,
                  background: 'var(--panel-accent)',
                  color: 'var(--panel-accent-text)',
                  fontSize: '0.82rem',
                }}
              >
                {user?.name?.charAt(0) || <UserIcon size={15} />}
              </div>
              <div className="min-w-0 flex-grow-1">
                <div className="small fw-semibold text-truncate" style={{ color: '#FAF8F3' }}>
                  {user?.name}
                </div>
                <div className="text-truncate" style={{ fontSize: '0.7rem', color: 'rgba(250,248,243,0.55)' }}>
                  {user?.primary_role?.name || panelLabel}
                </div>
              </div>
            </div>
          )}
          <button
            type="button"
            className="btn btn-sm w-100 d-flex align-items-center justify-content-center gap-2 text-light"
            style={{
              background: 'rgba(220, 69, 69, 0.14)',
              border: '1px solid rgba(220, 69, 69, 0.28)',
              color: '#FCA5A5',
            }}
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
          <div className="d-flex align-items-center gap-3 min-w-0">
            <button
              type="button"
              className="icon-btn d-lg-none"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
            >
              <Menu size={18} />
            </button>

            <div className="d-none d-sm-flex align-items-center gap-2 min-w-0">
              <span
                className="erp-badge fw-semibold"
                style={{
                  background: 'var(--panel-accent-soft)',
                  color: 'var(--panel-accent)',
                }}
              >
                {panelLabel}
              </span>
              {activeNav && (
                <span className="small fw-medium text-truncate" style={{ color: 'var(--text-secondary)' }}>
                  / {activeNav.label}
                </span>
              )}
            </div>
          </div>

          <div className="d-flex align-items-center gap-2 position-relative">
            {/* Quick Nav Search */}
            <div className="position-relative d-none d-md-block" style={{ width: 210 }}>
              <Search
                size={14}
                className="position-absolute top-50 translate-middle-y"
                style={{ left: 11, color: 'var(--text-muted)' }}
              />
              <input
                type="text"
                className="form-control form-control-sm ps-4"
                style={{ paddingLeft: '2rem', borderRadius: 999 }}
                placeholder="Quick find menu..."
                value={navSearch}
                onChange={(e) => setNavSearch(e.target.value)}
              />
            </div>

            {quickActions}

            {/* Theme Switcher */}
            <button
              type="button"
              className="icon-btn"
              onClick={toggleTheme}
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </button>

            {/* Notifications */}
            <div className="position-relative" ref={notifRef}>
              <button
                type="button"
                className="icon-btn position-relative"
                onClick={() => setNotifOpen((o) => !o)}
                aria-label="Notifications"
              >
                <Bell size={16} />
                {unreadCount > 0 && (
                  <span
                    className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger"
                    style={{ fontSize: '0.6rem' }}
                  >
                    {unreadCount}
                  </span>
                )}
              </button>

              <AnimatePresence>
                {notifOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.97 }}
                    transition={{ duration: 0.16 }}
                    className="erp-card-elevated position-absolute end-0 mt-2 overflow-hidden"
                    style={{ width: 340, zIndex: 1050, backgroundColor: 'var(--bg-surface)' }}
                  >
                    <div
                      className="px-3 py-2.5 border-bottom d-flex align-items-center justify-content-between"
                      style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-surface-alt)' }}
                    >
                      <span className="fw-bold small">Notifications</span>
                      <button
                        type="button"
                        className="btn btn-link btn-sm p-0 text-decoration-none fw-semibold"
                        style={{ color: 'var(--panel-accent)', fontSize: '0.76rem' }}
                        onClick={markAllRead}
                      >
                        <CheckCheck size={14} className="me-1" /> Mark all read
                      </button>
                    </div>
                    <div style={{ maxHeight: 320, overflowY: 'auto' }}>
                      {notifications.length === 0 ? (
                        <div className="p-4 text-center small text-muted">You are all caught up.</div>
                      ) : (
                        notifications.map((n) => (
                          <div
                            key={n.id}
                            className={`px-3 py-2.5 border-bottom small ${!n.is_read ? 'fw-medium' : 'opacity-75'}`}
                            style={{ borderColor: 'var(--border-subtle)' }}
                          >
                            <div className="d-flex justify-content-between align-items-center">
                              <span className="fw-semibold">{n.title}</span>
                              {!n.is_read && (
                                <span
                                  className="rounded-circle"
                                  style={{ width: 7, height: 7, backgroundColor: 'var(--panel-accent)' }}
                                />
                              )}
                            </div>
                            <div className="mt-0.5" style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                              {n.message}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Profile Pill */}
            <button
              type="button"
              className="btn btn-sm d-flex align-items-center gap-2 border rounded-pill px-2 py-1"
              style={{
                borderColor: 'var(--border-color)',
                backgroundColor: 'var(--bg-surface)',
                color: 'var(--text-primary)',
              }}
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
              <span className="small fw-semibold d-none d-md-inline">{user?.name}</span>
            </button>
          </div>
        </header>

        <main className="erp-content">{children}</main>
      </div>

      {/* Profile & Password Modal */}
      <Modal
        open={profileModal}
        onClose={() => setProfileModal(false)}
        title="My Profile & Security"
        subtitle="Update your account details and authentication password"
      >
        <form onSubmit={saveProfile} className="mb-4">
          <h6 className="fw-bold mb-3 font-display">Profile Details</h6>
          <div className="row g-3">
            <div className="col-md-6">
              <label className="form-label small fw-medium">Full Name</label>
              <input
                className="form-control"
                value={profileForm.name}
                onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                required
              />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-medium">Phone</label>
              <input
                className="form-control"
                value={profileForm.phone}
                onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
              />
            </div>
          </div>
          <button type="submit" className="btn btn-erp-primary btn-sm mt-3">
            Save Profile
          </button>
        </form>

        <hr style={{ borderColor: 'var(--border-color)' }} />

        <form onSubmit={changePassword}>
          <h6 className="fw-bold mb-3 font-display">Change Password</h6>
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
          <div className="row g-2 mb-3">
            <div className="col-md-6">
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
            <div className="col-md-6">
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
          </div>
          <button type="submit" className="btn btn-erp-ghost btn-sm">
            Update Password
          </button>
        </form>
      </Modal>
    </div>
  );
}
