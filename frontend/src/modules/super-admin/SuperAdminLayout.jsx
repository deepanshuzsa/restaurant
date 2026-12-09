import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Bell,
  CheckCheck,
  ChefHat,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Crown,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  MonitorPlay,
  Moon,
  Plus,
  Search,
  Settings,
  Shield,
  Store,
  Sun,
  User as UserIcon,
  Users,
  Zap,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { useToast } from '../../contexts/ToastContext';
import api from '../../api/client';
import { SaModal } from './components/SaWidgets';
import './superAdmin.css';

const NAV_ITEMS = [
  { group: 'Governance', to: '/admin/dashboard', label: 'Executive Dashboard', icon: LayoutDashboard },
  { group: 'Governance', to: '/admin/users', label: 'User Management', icon: Users },
  { group: 'Governance', to: '/admin/roles', label: 'Roles & Permissions', icon: Shield },
  { group: 'System & Analytics', to: '/admin/reports', label: 'Reports & Analytics', icon: BarChart3 },
  { group: 'System & Analytics', to: '/admin/notifications', label: 'Send Notifications', icon: Bell },
  { group: 'System & Analytics', to: '/admin/audit-logs', label: 'Audit Logs', icon: History },
  { group: 'System & Analytics', to: '/admin/settings', label: 'Restaurant & System', icon: Settings },
  { group: 'Workspaces', to: '/manager/dashboard', label: 'Manager Operations', icon: Store },
  { group: 'Workspaces', to: '/pos/terminal', label: 'POS Terminal', icon: MonitorPlay },
  { group: 'Workspaces', to: '/kitchen/display', label: 'Kitchen Display', icon: ChefHat },
];

export default function SuperAdminLayout({ children }) {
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
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [quickOpen, setQuickOpen] = useState(false);
  const [profileModal, setProfileModal] = useState(false);
  const [globalQuery, setGlobalQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);

  const [profileForm, setProfileForm] = useState({ name: user?.name || '', phone: user?.phone || '' });
  const [pwdForm, setPwdForm] = useState({ current_password: '', password: '', password_confirmation: '' });

  const notifRef = useRef(null);
  const profileRef = useRef(null);
  const quickRef = useRef(null);
  const searchInputRef = useRef(null);

  const toggleGroup = (name) => {
    setCollapsedGroups((prev) => ({ ...prev, [name]: !prev[name] }));
  };

  useEffect(() => {
    const onOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileMenuOpen(false);
      if (quickRef.current && !quickRef.current.contains(e.target)) setQuickOpen(false);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setNotifOpen(false);
        setProfileMenuOpen(false);
        setQuickOpen(false);
        setSearchFocused(false);
      }
      if (e.key === '/' && document.activeElement?.tagName !== 'INPUT' && document.activeElement?.tagName !== 'TEXTAREA') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const fetchNotifications = async () => {
    try {
      const { data } = await api.get('/notifications');
      setNotifications(data.notifications || []);
      setUnreadCount(data.unread_count || 0);
    } catch {
      // non-fatal
    }
  };

  useEffect(() => {
    fetchNotifications();
    const timer = setInterval(fetchNotifications, 30000);
    return () => clearInterval(timer);
  }, []);

  const markAllRead = async () => {
    try {
      await api.post('/notifications/read-all');
      fetchNotifications();
    } catch {
      // non-fatal
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/admin');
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

  const groupedNav = useMemo(() => {
    const groups = [];
    NAV_ITEMS.forEach((item) => {
      const gName = item.group || 'Navigation';
      let group = groups.find((g) => g.name === gName);
      if (!group) {
        group = { name: gName, items: [] };
        groups.push(group);
      }
      group.items.push(item);
    });
    return groups;
  }, []);

  const searchResults = useMemo(() => {
    const q = globalQuery.trim().toLowerCase();
    if (!q) return [];
    return NAV_ITEMS.filter((i) => i.label.toLowerCase().includes(q) || i.group.toLowerCase().includes(q));
  }, [globalQuery]);

  const activeNav = NAV_ITEMS.find((n) => location.pathname.startsWith(n.to));

  return (
    <div className="sa-shell">
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-lg-none"
          style={{ background: 'rgba(11, 16, 32, 0.65)', backdropFilter: 'blur(4px)', zIndex: 1035 }}
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Premium Gradient Sidebar */}
      <aside className={`sa-sidebar ${collapsed ? 'collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}`}>
        {/* Brand Header */}
        <div className="sa-sidebar-brand">
          <div className="d-flex align-items-center gap-2.5 overflow-hidden">
            <div className="sa-brand-mark">
              <Crown size={20} />
            </div>
            {!collapsed && (
              <div className="overflow-hidden">
                <div className="fw-bold font-display text-truncate" style={{ fontSize: '0.96rem', color: '#FFFFFF', lineHeight: 1.2 }}>
                  {settings?.restaurant_name || 'Aurelia ERP'}
                </div>
                <div className="d-flex align-items-center gap-1.5 mt-0.5">
                  <span
                    className="rounded-circle d-inline-block"
                    style={{ width: 6, height: 6, background: '#22C58B', boxShadow: '0 0 8px #22C58B' }}
                  />
                  <span style={{ fontSize: '0.68rem', color: 'rgba(203, 213, 225, 0.72)', letterSpacing: '0.06em', textTransform: 'uppercase', fontWeight: 600 }}>
                    Admin Panel
                  </span>
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            className="btn btn-sm d-none d-lg-inline-flex align-items-center justify-content-center p-1 rounded-2"
            style={{ color: 'rgba(255,255,255,0.68)', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }}
            onClick={() => setCollapsed((c) => !c)}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight size={15} /> : <ChevronLeft size={15} />}
          </button>
        </div>

        {/* Navigation Groups */}
        <nav className="sa-sidebar-nav">
          {groupedNav.map((group) => {
            const isGroupCollapsed = collapsedGroups[group.name];
            return (
              <div key={group.name} className="mb-3">
                {!collapsed && (
                  <button type="button" className="sa-nav-group-btn" onClick={() => toggleGroup(group.name)}>
                    <span>{group.name}</span>
                    <ChevronDown
                      size={13}
                      style={{
                        transform: isGroupCollapsed ? 'rotate(-90deg)' : 'rotate(0deg)',
                        transition: 'transform 180ms ease',
                      }}
                    />
                  </button>
                )}

                {(!isGroupCollapsed || collapsed) && (
                  <div className="mt-1">
                    {group.items.map((item) => {
                      const Icon = item.icon;
                      const isActive = location.pathname.startsWith(item.to);
                      return (
                        <NavLink
                          key={item.to}
                          to={item.to}
                          onClick={() => setMobileOpen(false)}
                          className={`sa-nav-link ${isActive ? 'active' : ''}`}
                          title={collapsed ? item.label : undefined}
                        >
                          {isActive && (
                            <motion.div
                              layoutId="sa-nav-pill"
                              className="sa-nav-active-pill"
                              transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                            />
                          )}
                          <Icon size={18} style={{ flexShrink: 0, color: isActive ? '#FFFFFF' : '#94A3B8' }} />
                          {!collapsed && <span className="text-truncate">{item.label}</span>}
                        </NavLink>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* Bottom Profile Section */}
        <div className="sa-sidebar-footer">
          <div
            className="d-flex align-items-center justify-content-between gap-2 p-2 rounded-3"
            style={{ background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.08)' }}
          >
            <div
              className="d-flex align-items-center gap-2.5 overflow-hidden"
              style={{ cursor: 'pointer' }}
              onClick={() => {
                setProfileForm({ name: user?.name || '', phone: user?.phone || '' });
                setProfileModal(true);
              }}
            >
              <div
                className="rounded-3 d-flex align-items-center justify-content-center fw-bold flex-shrink-0"
                style={{
                  width: 36,
                  height: 36,
                  background: 'linear-gradient(135deg, #F4B942 0%, #E09B1F 100%)',
                  color: '#10172A',
                  fontSize: '0.88rem',
                }}
              >
                {user?.name?.charAt(0)?.toUpperCase() || 'A'}
              </div>
              {!collapsed && (
                <div className="overflow-hidden">
                  <div className="small fw-semibold text-white text-truncate">{user?.name || 'Administrator'}</div>
                  <div style={{ fontSize: '0.68rem', color: 'rgba(203, 213, 225, 0.7)' }} className="text-truncate">
                    {user?.primary_role?.name === 'Super Admin' ? 'Admin' : (user?.primary_role?.name || 'Admin')}
                  </div>
                </div>
              )}
            </div>
            {!collapsed && (
              <button
                type="button"
                className="btn btn-sm p-1.5 rounded-2"
                style={{ color: '#FCA5A5', background: 'rgba(255, 120, 107, 0.14)', border: 0 }}
                onClick={handleLogout}
                title="Sign out"
              >
                <LogOut size={14} />
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="sa-main">
        {/* Top Navigation Bar */}
        <header className="sa-topbar">
          <div className="d-flex align-items-center gap-3 min-w-0">
            <button
              type="button"
              className="sa-icon-btn d-lg-none"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={18} />
            </button>

            <div className="min-w-0">
              <div className="d-flex align-items-center gap-2">
                <h5 className="fw-bold font-display mb-0 text-truncate" style={{ fontSize: '1.05rem' }}>
                  {activeNav?.label || 'Admin Panel'}
                </h5>
                <span className="sa-badge sa-badge-violet d-none d-sm-inline-flex">Enterprise</span>
              </div>
              <div className="d-none d-md-flex align-items-center gap-1.5" style={{ fontSize: '0.73rem', color: 'var(--sa-text-muted)' }}>
                <span>Admin Panel</span>
                <span>/</span>
                <span>{activeNav?.group || 'Console'}</span>
                <span>/</span>
                <span style={{ color: 'var(--sa-violet)', fontWeight: 600 }}>{activeNav?.label || 'Overview'}</span>
              </div>
            </div>
          </div>

          <div className="d-flex align-items-center gap-2">
            {/* Global Search */}
            <div className="sa-search-wrap d-none d-md-block">
              <Search size={15} className="position-absolute top-50 translate-middle-y" style={{ left: 12, color: 'var(--sa-text-muted)' }} />
              <input
                ref={searchInputRef}
                type="text"
                className="sa-search-input"
                placeholder="Jump to module..."
                value={globalQuery}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
                onChange={(e) => setGlobalQuery(e.target.value)}
              />
              <span className="sa-kbd">/</span>

              <AnimatePresence>
                {searchFocused && globalQuery.trim() !== '' && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    className="sa-dropdown position-absolute start-0 w-100 mt-2 p-2"
                    style={{ zIndex: 1050 }}
                  >
                    {searchResults.length === 0 ? (
                      <div className="small p-2 text-center" style={{ color: 'var(--sa-text-muted)' }}>No matching module</div>
                    ) : (
                      searchResults.map((item) => {
                        const Icon = item.icon;
                        return (
                          <button
                            key={item.to}
                            type="button"
                            className="btn btn-sm w-100 text-start d-flex align-items-center gap-2 p-2 rounded-3"
                            style={{ color: 'var(--sa-text-primary)' }}
                            onMouseDown={() => {
                              navigate(item.to);
                              setGlobalQuery('');
                            }}
                          >
                            <Icon size={14} style={{ color: 'var(--sa-violet)' }} />
                            <span className="small fw-medium">{item.label}</span>
                          </button>
                        );
                      })
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Quick Action Button & Dropdown */}
            <div className="position-relative" ref={quickRef}>
              <button
                type="button"
                className="btn sa-btn-primary d-none d-sm-inline-flex align-items-center gap-1.5"
                onClick={() => setQuickOpen((o) => !o)}
              >
                <Zap size={15} />
                <span className="d-none d-xl-inline">Quick Action</span>
                <ChevronDown size={13} />
              </button>

              <AnimatePresence>
                {quickOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.97 }}
                    transition={{ duration: 0.16 }}
                    className="sa-dropdown position-absolute end-0 mt-2 p-2"
                    style={{ width: 225, zIndex: 1050 }}
                  >
                    <div className="px-2 py-1 text-uppercase fw-bold" style={{ fontSize: '0.67rem', color: 'var(--sa-text-muted)', letterSpacing: '0.06em' }}>
                      Shortcuts
                    </div>
                    <Link to="/admin/users" onClick={() => setQuickOpen(false)} className="sa-quick-tile py-2 px-2.5 mb-1">
                      <Plus size={15} style={{ color: 'var(--sa-violet)' }} />
                      <span className="small fw-semibold">Manage Staff Users</span>
                    </Link>
                    <Link to="/admin/notifications" onClick={() => setQuickOpen(false)} className="sa-quick-tile py-2 px-2.5 mb-1">
                      <Bell size={15} style={{ color: 'var(--sa-gold)' }} />
                      <span className="small fw-semibold">Send Notification</span>
                    </Link>
                    <Link to="/admin/reports" onClick={() => setQuickOpen(false)} className="sa-quick-tile py-2 px-2.5 mb-1">
                      <BarChart3 size={15} style={{ color: 'var(--sa-emerald)' }} />
                      <span className="small fw-semibold">Financial Reports</span>
                    </Link>
                    <Link to="/pos/terminal" onClick={() => setQuickOpen(false)} className="sa-quick-tile py-2 px-2.5 mb-1">
                      <MonitorPlay size={15} style={{ color: 'var(--sa-cyan)' }} />
                      <span className="small fw-semibold">Open POS Terminal</span>
                    </Link>
                    <Link to="/kitchen/display" onClick={() => setQuickOpen(false)} className="sa-quick-tile py-2 px-2.5">
                      <ChefHat size={15} style={{ color: 'var(--sa-gold)' }} />
                      <span className="small fw-semibold">Open Kitchen Display</span>
                    </Link>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Theme Toggle */}
            <button
              type="button"
              className="sa-icon-btn"
              onClick={toggleTheme}
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun size={17} style={{ color: '#F4B942' }} /> : <Moon size={17} />}
            </button>

            {/* Notifications */}
            <div className="position-relative" ref={notifRef}>
              <button
                type="button"
                className="sa-icon-btn"
                onClick={() => setNotifOpen((o) => !o)}
                aria-label="Notifications"
              >
                <Bell size={17} />
                {unreadCount > 0 && (
                  <span
                    className="position-absolute top-0 end-0 translate-middle badge rounded-pill"
                    style={{
                      background: 'linear-gradient(135deg, #FF786B 0%, #DC2626 100%)',
                      fontSize: '0.62rem',
                      padding: '0.22rem 0.4rem',
                      transform: 'translate(25%, -25%)',
                    }}
                  >
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              <AnimatePresence>
                {notifOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.97 }}
                    transition={{ duration: 0.16 }}
                    className="sa-dropdown position-absolute end-0 mt-2 overflow-hidden"
                    style={{ width: 330, zIndex: 1050 }}
                  >
                    <div
                      className="px-3 py-2.5 border-bottom d-flex align-items-center justify-content-between"
                      style={{ borderColor: 'var(--sa-border)', background: 'var(--sa-surface-alt)' }}
                    >
                      <span className="fw-bold small font-display">Notifications ({unreadCount})</span>
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          className="btn btn-link btn-sm p-0 text-decoration-none d-inline-flex align-items-center gap-1"
                          style={{ color: 'var(--sa-violet)', fontSize: '0.76rem', fontWeight: 600 }}
                          onClick={markAllRead}
                        >
                          <CheckCheck size={13} /> Mark all read
                        </button>
                      )}
                    </div>
                    <div style={{ maxHeight: 320, overflowY: 'auto' }}>
                      {notifications.length === 0 ? (
                        <div className="p-4 text-center small" style={{ color: 'var(--sa-text-muted)' }}>
                          All caught up! No notifications.
                        </div>
                      ) : (
                        notifications.slice(0, 8).map((n) => (
                          <div
                            key={n.id}
                            className="px-3 py-2.5 border-bottom"
                            style={{
                              borderColor: 'var(--sa-border-subtle)',
                              background: n.is_read ? 'transparent' : 'rgba(115, 87, 246, 0.06)',
                            }}
                          >
                            <div className="small fw-semibold">{n.title || n.type}</div>
                            <div style={{ fontSize: '0.76rem', color: 'var(--sa-text-muted)' }}>{n.message}</div>
                          </div>
                        ))
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* User Profile Dropdown */}
            <div className="position-relative" ref={profileRef}>
              <button
                type="button"
                className="btn d-flex align-items-center gap-2 p-1 pe-2 rounded-3 border"
                style={{
                  background: 'var(--sa-surface)',
                  borderColor: 'var(--sa-border)',
                  color: 'var(--sa-text-primary)',
                }}
                onClick={() => setProfileMenuOpen((o) => !o)}
              >
                <div
                  className="rounded-2 d-flex align-items-center justify-content-center fw-bold"
                  style={{
                    width: 32,
                    height: 32,
                    background: 'linear-gradient(135deg, #7357F6 0%, #4169E1 100%)',
                    color: '#FFFFFF',
                    fontSize: '0.82rem',
                  }}
                >
                  {user?.name?.charAt(0)?.toUpperCase() || 'A'}
                </div>
                <div className="d-none d-sm-block text-start">
                  <div className="fw-semibold" style={{ fontSize: '0.8rem', lineHeight: 1.15 }}>
                    {user?.name || 'Admin'}
                  </div>
                  <div style={{ fontSize: '0.67rem', color: 'var(--sa-text-muted)' }}>Admin Panel</div>
                </div>
                <ChevronDown size={14} style={{ color: 'var(--sa-text-muted)' }} />
              </button>

              <AnimatePresence>
                {profileMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.97 }}
                    transition={{ duration: 0.16 }}
                    className="sa-dropdown position-absolute end-0 mt-2 p-2"
                    style={{ width: 220, zIndex: 1050 }}
                  >
                    <div className="px-2.5 py-2 border-bottom mb-1" style={{ borderColor: 'var(--sa-border-subtle)' }}>
                      <div className="small fw-bold text-truncate">{user?.name}</div>
                      <div className="text-truncate" style={{ fontSize: '0.73rem', color: 'var(--sa-text-muted)' }}>{user?.email}</div>
                    </div>
                    <button
                      type="button"
                      className="btn btn-sm w-100 text-start d-flex align-items-center gap-2 p-2 rounded-3"
                      style={{ color: 'var(--sa-text-primary)' }}
                      onClick={() => {
                        setProfileMenuOpen(false);
                        setProfileForm({ name: user?.name || '', phone: user?.phone || '' });
                        setProfileModal(true);
                      }}
                    >
                      <UserIcon size={15} style={{ color: 'var(--sa-violet)' }} />
                      <span className="small fw-medium">Account &amp; Security</span>
                    </button>
                    <Link
                      to="/admin/settings"
                      onClick={() => setProfileMenuOpen(false)}
                      className="btn btn-sm w-100 text-start d-flex align-items-center gap-2 p-2 rounded-3"
                      style={{ color: 'var(--sa-text-primary)' }}
                    >
                      <Settings size={15} style={{ color: 'var(--sa-cyan)' }} />
                      <span className="small fw-medium">System Settings</span>
                    </Link>
                    <div className="border-top my-1" style={{ borderColor: 'var(--sa-border-subtle)' }} />
                    <button
                      type="button"
                      className="btn btn-sm w-100 text-start d-flex align-items-center gap-2 p-2 rounded-3 text-danger"
                      onClick={handleLogout}
                    >
                      <LogOut size={15} />
                      <span className="small fw-semibold">Sign Out</span>
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="sa-content">{children}</main>
      </div>

      {/* Profile & Password Modal */}
      <SaModal
        open={profileModal}
        onClose={() => setProfileModal(false)}
        title="Account & Security"
        subtitle="Update your Admin profile details or rotate your password."
      >
        <form onSubmit={saveProfile} className="mb-4 pb-4 border-bottom" style={{ borderColor: 'var(--sa-border)' }}>
          <h6 className="fw-bold font-display mb-3">Profile Information</h6>
          <div className="row g-2 mb-3">
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Full Name</label>
              <input
                className="form-control"
                value={profileForm.name}
                onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                required
              />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Phone</label>
              <input
                className="form-control"
                value={profileForm.phone}
                onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
              />
            </div>
          </div>
          <div className="d-flex justify-content-end">
            <button type="submit" className="btn sa-btn-primary btn-sm">
              Save Profile
            </button>
          </div>
        </form>

        <form onSubmit={changePassword}>
          <h6 className="fw-bold font-display mb-3">Change Password</h6>
          <div className="row g-2 mb-3">
            <div className="col-12">
              <label className="form-label small fw-semibold">Current Password</label>
              <input
                type="password"
                className="form-control"
                value={pwdForm.current_password}
                onChange={(e) => setPwdForm({ ...pwdForm, current_password: e.target.value })}
                required
              />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold">New Password</label>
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
              <label className="form-label small fw-semibold">Confirm Password</label>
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
          <div className="d-flex justify-content-end">
            <button type="submit" className="btn sa-btn-primary btn-sm">
              Update Password
            </button>
          </div>
        </form>
      </SaModal>
    </div>
  );
}
