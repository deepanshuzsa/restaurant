import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  Boxes,
  CheckCheck,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Grid2x2,
  LayoutDashboard,
  LogOut,
  Menu,
  MonitorPlay,
  Moon,
  Search,
  Sparkles,
  Store,
  Sun,
  Truck,
  User as UserIcon,
  Users,
  Utensils,
  Wallet,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { useToast } from '../../contexts/ToastContext';
import api from '../../api/client';
import { MgrModal } from './components/MgrWidgets';
import './manager.css';

const NAV_ITEMS = [
  { group: 'Operations', to: '/manager/dashboard', label: 'Operations Dashboard', icon: LayoutDashboard },
  { group: 'Operations', to: '/manager/orders', label: 'Order Management', icon: ClipboardList },
  { group: 'Operations', to: '/manager/notifications', label: 'Send Notifications', icon: Bell },
  { group: 'Menu & Floor', to: '/manager/menu', label: 'Menu & Categories', icon: Utensils },
  { group: 'Menu & Floor', to: '/manager/tables', label: 'Tables & Reservations', icon: Grid2x2 },
  { group: 'Supply Chain', to: '/manager/inventory', label: 'Inventory & Recipes', icon: Boxes },
  { group: 'Supply Chain', to: '/manager/purchases', label: 'Suppliers & Purchases', icon: Truck },
  { group: 'People & Finance', to: '/manager/hr', label: 'Staff & Attendance', icon: Users },
  { group: 'People & Finance', to: '/manager/finance', label: 'Expenses & Finance', icon: Wallet },
];

export default function ManagerLayout({ children }) {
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

  const toggleGroup = (name) => setCollapsedGroups((prev) => ({ ...prev, [name]: !prev[name] }));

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
    <div className="mgr-shell">
      {mobileOpen && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-lg-none"
          style={{ background: 'rgba(12, 26, 22, 0.65)', backdropFilter: 'blur(4px)', zIndex: 1035 }}
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Deep Forest Green Sidebar */}
      <aside className={`mgr-sidebar ${collapsed ? 'collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}`}>
        <div className="mgr-sidebar-brand">
          <div className="d-flex align-items-center gap-2.5 overflow-hidden">
            <div className="mgr-brand-mark">
              <Store size={20} />
            </div>
            {!collapsed && (
              <div className="overflow-hidden">
                <div className="fw-bold font-display text-truncate" style={{ fontSize: '0.96rem', color: '#FFFFFF', lineHeight: 1.2 }}>
                  {settings?.restaurant_name || 'Aurelia Bistro'}
                </div>
                <div className="d-flex align-items-center gap-1.5 mt-0.5">
                  <span className="rounded-circle d-inline-block" style={{ width: 6, height: 6, background: '#D8B56D' }} />
                  <span style={{ fontSize: '0.67rem', color: '#D8B56D', letterSpacing: '0.07em', textTransform: 'uppercase', fontWeight: 700 }}>
                    Manager Suite
                  </span>
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            className="btn btn-sm d-none d-lg-inline-flex align-items-center justify-content-center p-1 rounded-2"
            style={{ color: '#F8F6F0', background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)' }}
            onClick={() => setCollapsed((c) => !c)}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight size={15} /> : <ChevronLeft size={15} />}
          </button>
        </div>

        <nav className="mgr-sidebar-nav">
          {groupedNav.map((group) => {
            const isGroupCollapsed = collapsedGroups[group.name];
            return (
              <div key={group.name} className="mb-3">
                {!collapsed && (
                  <button type="button" className="mgr-nav-group-btn" onClick={() => toggleGroup(group.name)}>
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
                          className={`mgr-nav-link ${isActive ? 'active' : ''}`}
                          title={collapsed ? item.label : undefined}
                        >
                          {isActive && (
                            <motion.div
                              layoutId="mgr-nav-pill"
                              className="mgr-nav-active-pill"
                              transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                            />
                          )}
                          <Icon size={18} style={{ flexShrink: 0, color: isActive ? '#153D32' : '#A9C5B2' }} />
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

        <div className="mgr-sidebar-footer">
          <div
            className="d-flex align-items-center justify-content-between gap-2 p-2 rounded-3"
            style={{ background: 'rgba(255, 255, 255, 0.06)', border: '1px solid rgba(216, 181, 109, 0.16)' }}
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
                style={{ width: 36, height: 36, background: 'linear-gradient(135deg, #D8B56D 0%, #B89146 100%)', color: '#153D32', fontSize: '0.88rem' }}
              >
                {user?.name?.charAt(0)?.toUpperCase() || 'M'}
              </div>
              {!collapsed && (
                <div className="overflow-hidden">
                  <div className="small fw-semibold text-white text-truncate">{user?.name || 'Manager'}</div>
                  <div style={{ fontSize: '0.68rem', color: '#A9C5B2' }} className="text-truncate">
                    {user?.primary_role?.name || 'Restaurant Manager'}
                  </div>
                </div>
              )}
            </div>
            {!collapsed && (
              <button
                type="button"
                className="btn btn-sm p-1.5 rounded-2"
                style={{ color: '#FCA5A5', background: 'rgba(215, 123, 91, 0.18)', border: 0 }}
                onClick={handleLogout}
                title="Sign out"
              >
                <LogOut size={14} />
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* Main Area */}
      <div className="mgr-main">
        <header className="mgr-topbar">
          <div className="d-flex align-items-center gap-3 min-w-0">
            <button type="button" className="mgr-icon-btn d-lg-none" onClick={() => setMobileOpen(true)} aria-label="Open menu">
              <Menu size={18} />
            </button>

            <div className="min-w-0">
              <div className="d-flex align-items-center gap-2">
                <h5 className="fw-bold font-display mb-0 text-truncate" style={{ fontSize: '1.04rem' }}>
                  {activeNav?.label || 'Operations'}
                </h5>
                <span className="mgr-badge mgr-badge-emerald d-none d-sm-inline-flex">Hospitality</span>
              </div>
              <div className="d-none d-md-flex align-items-center gap-1.5" style={{ fontSize: '0.73rem', color: 'var(--mgr-text-muted)' }}>
                <span>Manager</span>
                <span>/</span>
                <span>{activeNav?.group || 'Operations'}</span>
                <span>/</span>
                <span style={{ color: 'var(--mgr-emerald)', fontWeight: 600 }}>{activeNav?.label || 'Overview'}</span>
              </div>
            </div>
          </div>

          <div className="d-flex align-items-center gap-2">
            {/* Search */}
            <div className="position-relative d-none d-md-block">
              <Search size={15} className="position-absolute top-50 translate-middle-y" style={{ left: 12, color: 'var(--mgr-text-muted)' }} />
              <input
                ref={searchInputRef}
                type="text"
                className="mgr-search-input"
                placeholder="Quick find..."
                value={globalQuery}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
                onChange={(e) => setGlobalQuery(e.target.value)}
              />
              <AnimatePresence>
                {searchFocused && globalQuery.trim() !== '' && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    className="mgr-dropdown position-absolute start-0 w-100 mt-2 p-2"
                    style={{ zIndex: 1050 }}
                  >
                    {searchResults.length === 0 ? (
                      <div className="small p-2 text-center" style={{ color: 'var(--mgr-text-muted)' }}>No matching page</div>
                    ) : (
                      searchResults.map((item) => {
                        const Icon = item.icon;
                        return (
                          <button
                            key={item.to}
                            type="button"
                            className="btn btn-sm w-100 text-start d-flex align-items-center gap-2 p-2 rounded-3"
                            style={{ color: 'var(--mgr-text)' }}
                            onMouseDown={() => {
                              navigate(item.to);
                              setGlobalQuery('');
                            }}
                          >
                            <Icon size={14} style={{ color: 'var(--mgr-emerald)' }} />
                            <span className="small fw-medium">{item.label}</span>
                          </button>
                        );
                      })
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Quick Actions */}
            <div className="position-relative" ref={quickRef}>
              <button
                type="button"
                className="btn mgr-btn-primary d-none d-sm-inline-flex align-items-center gap-1.5"
                onClick={() => setQuickOpen((o) => !o)}
              >
                <Sparkles size={14} />
                <span className="d-none d-xl-inline">Quick Actions</span>
                <ChevronDown size={13} />
              </button>

              <AnimatePresence>
                {quickOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.97 }}
                    className="mgr-dropdown position-absolute end-0 mt-2 p-2"
                    style={{ width: 220, zIndex: 1050 }}
                  >
                    <Link to="/pos/terminal" onClick={() => setQuickOpen(false)} className="btn btn-sm w-100 text-start d-flex align-items-center gap-2 p-2 rounded-3" style={{ color: 'var(--mgr-text)' }}>
                      <MonitorPlay size={15} style={{ color: 'var(--mgr-emerald)' }} /> Open POS Terminal
                    </Link>
                    <Link to="/manager/orders" onClick={() => setQuickOpen(false)} className="btn btn-sm w-100 text-start d-flex align-items-center gap-2 p-2 rounded-3" style={{ color: 'var(--mgr-text)' }}>
                      <ClipboardList size={15} style={{ color: 'var(--mgr-gold)' }} /> Order Management
                    </Link>
                    <Link to="/manager/menu" onClick={() => setQuickOpen(false)} className="btn btn-sm w-100 text-start d-flex align-items-center gap-2 p-2 rounded-3" style={{ color: 'var(--mgr-text)' }}>
                      <Utensils size={15} style={{ color: 'var(--mgr-terracotta)' }} /> Menu &amp; Categories
                    </Link>
                    <Link to="/manager/notifications" onClick={() => setQuickOpen(false)} className="btn btn-sm w-100 text-start d-flex align-items-center gap-2 p-2 rounded-3" style={{ color: 'var(--mgr-text)' }}>
                      <Bell size={15} style={{ color: 'var(--mgr-emerald)' }} /> Send Notification
                    </Link>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Theme Toggle */}
            <button type="button" className="mgr-icon-btn" onClick={toggleTheme} title="Toggle theme" aria-label="Toggle theme">
              {theme === 'dark' ? <Sun size={17} style={{ color: '#D8B56D' }} /> : <Moon size={17} />}
            </button>

            {/* Notifications */}
            <div className="position-relative" ref={notifRef}>
              <button type="button" className="mgr-icon-btn" onClick={() => setNotifOpen((o) => !o)} aria-label="Notifications">
                <Bell size={17} />
                {unreadCount > 0 && (
                  <span
                    className="position-absolute top-0 end-0 translate-middle badge rounded-pill"
                    style={{ background: '#D77B5B', color: '#FFFFFF', fontSize: '0.62rem', padding: '0.22rem 0.4rem' }}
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
                    className="mgr-dropdown position-absolute end-0 mt-2 overflow-hidden"
                    style={{ width: 325, zIndex: 1050 }}
                  >
                    <div className="px-3 py-2.5 border-bottom d-flex align-items-center justify-content-between" style={{ borderColor: 'var(--mgr-border)', background: 'var(--mgr-surface-ivory)' }}>
                      <span className="fw-bold small font-display">Notifications ({unreadCount})</span>
                      {unreadCount > 0 && (
                        <button type="button" className="btn btn-link btn-sm p-0 text-decoration-none d-inline-flex align-items-center gap-1" style={{ color: 'var(--mgr-emerald)', fontSize: '0.75rem', fontWeight: 600 }} onClick={markAllRead}>
                          <CheckCheck size={13} /> Mark all read
                        </button>
                      )}
                    </div>
                    <div style={{ maxHeight: 300, overflowY: 'auto' }}>
                      {notifications.length === 0 ? (
                        <div className="p-4 text-center small" style={{ color: 'var(--mgr-text-muted)' }}>No notifications yet.</div>
                      ) : (
                        notifications.slice(0, 8).map((n) => (
                          <div key={n.id} className="px-3 py-2.5 border-bottom" style={{ borderColor: 'var(--mgr-border-subtle)', background: n.is_read ? 'transparent' : 'rgba(33, 134, 106, 0.06)' }}>
                            <div className="small fw-semibold">{n.title || n.type}</div>
                            <div style={{ fontSize: '0.76rem', color: 'var(--mgr-text-muted)' }}>{n.message}</div>
                          </div>
                        ))
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Profile Dropdown */}
            <div className="position-relative" ref={profileRef}>
              <button
                type="button"
                className="btn d-flex align-items-center gap-2 p-1 pe-2 rounded-3 border"
                style={{ background: 'var(--mgr-surface)', borderColor: 'var(--mgr-border)', color: 'var(--mgr-text)' }}
                onClick={() => setProfileMenuOpen((o) => !o)}
              >
                <div
                  className="rounded-2 d-flex align-items-center justify-content-center fw-bold"
                  style={{ width: 32, height: 32, background: 'linear-gradient(135deg, #153D32 0%, #21866A 100%)', color: '#FFFFFF', fontSize: '0.82rem' }}
                >
                  {user?.name?.charAt(0)?.toUpperCase() || 'M'}
                </div>
                <div className="d-none d-sm-block text-start">
                  <div className="fw-semibold" style={{ fontSize: '0.8rem', lineHeight: 1.15 }}>{user?.name || 'Manager'}</div>
                  <div style={{ fontSize: '0.67rem', color: 'var(--mgr-text-muted)' }}>Manager</div>
                </div>
                <ChevronDown size={14} style={{ color: 'var(--mgr-text-muted)' }} />
              </button>

              <AnimatePresence>
                {profileMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.97 }}
                    className="mgr-dropdown position-absolute end-0 mt-2 p-2"
                    style={{ width: 215, zIndex: 1050 }}
                  >
                    <div className="px-2.5 py-2 border-bottom mb-1" style={{ borderColor: 'var(--mgr-border-subtle)' }}>
                      <div className="small fw-bold text-truncate">{user?.name}</div>
                      <div className="text-truncate" style={{ fontSize: '0.73rem', color: 'var(--mgr-text-muted)' }}>{user?.email}</div>
                    </div>
                    <button
                      type="button"
                      className="btn btn-sm w-100 text-start d-flex align-items-center gap-2 p-2 rounded-3"
                      style={{ color: 'var(--mgr-text)' }}
                      onClick={() => {
                        setProfileMenuOpen(false);
                        setProfileForm({ name: user?.name || '', phone: user?.phone || '' });
                        setProfileModal(true);
                      }}
                    >
                      <UserIcon size={15} style={{ color: 'var(--mgr-emerald)' }} />
                      <span className="small fw-medium">Account &amp; Password</span>
                    </button>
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

        <main className="mgr-content">{children}</main>
      </div>

      {/* Profile & Password Modal */}
      <MgrModal open={profileModal} onClose={() => setProfileModal(false)} title="Manager Account & Security" subtitle="Update your profile details or change your password.">
        <form onSubmit={saveProfile} className="mb-4 pb-4 border-bottom" style={{ borderColor: 'var(--mgr-border)' }}>
          <h6 className="fw-bold font-display mb-3">Profile Information</h6>
          <div className="row g-2 mb-3">
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Full Name</label>
              <input className="form-control" value={profileForm.name} onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })} required />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Phone</label>
              <input className="form-control" value={profileForm.phone} onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })} />
            </div>
          </div>
          <div className="d-flex justify-content-end">
            <button type="submit" className="btn mgr-btn-primary btn-sm">Save Profile</button>
          </div>
        </form>

        <form onSubmit={changePassword}>
          <h6 className="fw-bold font-display mb-3">Change Password</h6>
          <div className="row g-2 mb-3">
            <div className="col-12">
              <label className="form-label small fw-semibold">Current Password</label>
              <input type="password" className="form-control" value={pwdForm.current_password} onChange={(e) => setPwdForm({ ...pwdForm, current_password: e.target.value })} required />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold">New Password</label>
              <input type="password" className="form-control" value={pwdForm.password} onChange={(e) => setPwdForm({ ...pwdForm, password: e.target.value })} required minLength={8} />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Confirm Password</label>
              <input type="password" className="form-control" value={pwdForm.password_confirmation} onChange={(e) => setPwdForm({ ...pwdForm, password_confirmation: e.target.value })} required minLength={8} />
            </div>
          </div>
          <div className="d-flex justify-content-end">
            <button type="submit" className="btn mgr-btn-primary btn-sm">Update Password</button>
          </div>
        </form>
      </MgrModal>
    </div>
  );
}
