import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  Check,
  ChefHat,
  ClipboardList,
  Crown,
  Eye,
  EyeOff,
  Headphones,
  Lock,
  Mail,
  MonitorPlay,
  ShieldCheck,
  TrendingUp,
  Users,
  UtensilsCrossed,
} from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { getApiError } from '../../utils/format';
import api from '../../api/client';
import Modal from '../../components/common/Modal';
import './burgerLayersLogin.css';

const WORKSPACES = [
  {
    key: 'superadmin',
    path: '/admin',
    title: 'Administrator',
    subtitle: 'Full Access',
    icon: Crown,
    accent: '#7357F6',
    gold: '#F4B942',
    iconColor: '#F4B942',
    bg: 'linear-gradient(155deg, rgba(115, 87, 246, 0.45) 0%, rgba(41, 44, 100, 0.88) 100%)',
    border: '#7357F6',
    glow: '0 0 24px rgba(115, 87, 246, 0.48)',
    allowedRoles: ['super_admin'],
    targetRoute: '/admin/dashboard',
    demoEmail: 'admin@aureliaerp.com',
  },
  {
    key: 'manager',
    path: '/manager',
    title: 'Restaurant Manager',
    subtitle: 'Manage Operations',
    icon: Users,
    accent: '#21866A',
    gold: '#D8B56D',
    iconColor: '#D8B56D',
    bg: 'linear-gradient(155deg, rgba(33, 134, 106, 0.45) 0%, rgba(21, 61, 50, 0.9) 100%)',
    border: '#21866A',
    glow: '0 0 22px rgba(33, 134, 106, 0.45)',
    allowedRoles: ['super_admin', 'restaurant_manager'],
    targetRoute: '/manager/dashboard',
    demoEmail: 'manager@aureliaerp.com',
  },
  {
    key: 'pos',
    path: '/pos',
    title: 'POS Cashier',
    subtitle: 'Handle Orders',
    icon: MonitorPlay,
    accent: '#EA580C',
    gold: '#FB923C',
    iconColor: '#FB923C',
    bg: 'linear-gradient(155deg, rgba(234, 88, 12, 0.45) 0%, rgba(136, 19, 55, 0.88) 100%)',
    border: '#EA580C',
    glow: '0 0 22px rgba(234, 88, 12, 0.45)',
    allowedRoles: ['super_admin', 'restaurant_manager', 'pos_cashier'],
    targetRoute: '/pos/terminal',
    demoEmail: 'cashier@aureliaerp.com',
  },
  {
    key: 'kitchen',
    path: '/kitchen',
    title: 'Kitchen Chef',
    subtitle: 'Prepare Orders',
    icon: ChefHat,
    accent: '#FF7A1A',
    gold: '#FFD166',
    iconColor: '#FFD166',
    bg: 'linear-gradient(155deg, rgba(255, 122, 26, 0.42) 0%, rgba(27, 34, 43, 0.92) 100%)',
    border: '#FF7A1A',
    glow: '0 0 22px rgba(255, 122, 26, 0.45)',
    allowedRoles: ['super_admin', 'restaurant_manager', 'kitchen_chef'],
    targetRoute: '/kitchen/display',
    demoEmail: 'chef@aureliaerp.com',
  },
];

const PARTICLES = [
  { top: '14%', left: '6%', size: 6, delay: 0 },
  { top: '28%', left: '92%', size: 8, delay: 1.2 },
  { top: '72%', left: '4%', size: 7, delay: 0.6 },
  { top: '82%', left: '94%', size: 5, delay: 1.8 },
  { top: '46%', left: '50%', size: 6, delay: 2.2 },
  { top: '10%', left: '68%', size: 5, delay: 0.9 },
];

export const PANEL_CONFIGS = Object.fromEntries(WORKSPACES.map((w) => [w.key, w]));

function GoldenLogo({ size = 40, color = '#FFB629' }) {
  return (
    <div
      className="rounded-3 d-flex align-items-center justify-content-center flex-shrink-0"
      style={{
        width: size,
        height: size,
        background: `${color}22`,
        border: `1px solid ${color}77`,
        color,
        boxShadow: `0 0 18px ${color}33`,
      }}
    >
      <UtensilsCrossed size={Math.round(size * 0.5)} />
    </div>
  );
}

export default function PanelLoginPage({ panel = 'superadmin' }) {
  const initialWs = PANEL_CONFIGS[panel] || WORKSPACES[0];
  const reduce = useReducedMotion();

  const { user, roleSlug, login, logout } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [selectedKey, setSelectedKey] = useState(initialWs.key);
  const [email, setEmail] = useState(initialWs.demoEmail);
  const [password, setPassword] = useState('Password@123');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPwd, setShowPwd] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');

  const activeWs = PANEL_CONFIGS[selectedKey] || WORKSPACES[0];
  const isAlreadyAuthorized = Boolean(user && activeWs.allowedRoles.includes(roleSlug));

  const selectWorkspace = (ws) => {
    setSelectedKey(ws.key);
    setEmail(ws.demoEmail);
    setPassword('Password@123');
    if (window.location.pathname !== ws.path) {
      window.history.replaceState(null, '', ws.path);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const loggedUser = await login(email, password);
      const userRole = loggedUser?.primary_role?.slug;
      if (!activeWs.allowedRoles.includes(userRole)) {
        await logout();
        addToast(`Access denied: ${activeWs.title} is restricted to authorized ${activeWs.title} roles.`, 'error');
        return;
      }
      addToast(`Welcome back, ${loggedUser.name}`);
      navigate(activeWs.targetRoute);
    } catch (err) {
      addToast(getApiError(err, 'Invalid credentials'), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgot = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/auth/forgot-password', { email: forgotEmail });
      addToast(data.message, 'info');
      setForgotOpen(false);
    } catch (err) {
      addToast(getApiError(err), 'error');
    }
  };

  return (
    <div className={`bl-login-root ws-${selectedKey}`}>
      {/* Animated Background Wave Ribbons */}
      <div className="bl-wave-ribbon" style={{ top: '12%' }} />
      <div className="bl-wave-ribbon r2" />

      {/* Floating Ambient Glowing Particles */}
      {!reduce &&
        PARTICLES.map((pt, i) => (
          <motion.span
            key={i}
            animate={{ y: [0, -18, 0], opacity: [0.3, 0.85, 0.3], scale: [1, 1.3, 1] }}
            transition={{ duration: 4.5 + i * 0.6, delay: pt.delay, repeat: Infinity, ease: 'easeInOut' }}
            className="position-fixed rounded-circle"
            style={{
              top: pt.top,
              left: pt.left,
              width: pt.size,
              height: pt.size,
              background: i % 2 === 0 ? activeWs.gold : activeWs.accent,
              boxShadow: `0 0 14px ${i % 2 === 0 ? activeWs.gold : activeWs.accent}`,
              pointerEvents: 'none',
              zIndex: 1,
            }}
          />
        ))}

      {/* Main Two-Panel Container */}
      <div className="container-fluid px-3 px-md-4 px-xl-5 py-4 flex-grow-1 d-flex align-items-center justify-content-center position-relative" style={{ zIndex: 2, maxWidth: 1380 }}>
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="row g-3 g-lg-4 w-100 align-items-stretch"
        >
          {/* LEFT PANEL — VIDEO RESTAURANT SHOWCASE */}
          <div className="col-lg-6 d-flex">
            <div className="bl-panel w-100 p-4 p-xl-5 d-flex flex-column justify-content-between position-relative" style={{ minHeight: 590 }}>
              {/* Looping Culinary Background Video */}
              <video
                className="bl-showcase-video"
                autoPlay
                loop
                muted
                playsInline
                poster="/images/chef-burger-hero.jpg"
              >
                <source src="/videos/kitchen-showcase.mp4" type="video/mp4" />
              </video>
              <div className="bl-showcase-overlay" />

              {/* Top Branding */}
              <div className="position-relative" style={{ zIndex: 2 }}>
                <div className="d-flex align-items-center gap-3 mb-4">
                  <GoldenLogo size={46} color={activeWs.gold} />
                  <div>
                    <div className="fw-bold font-display fs-4 lh-1">
                      <span className="text-white">Burger </span>
                      <span style={{ color: activeWs.accent }}>Layers</span>
                    </div>
                    <div className="d-flex align-items-center gap-2 mt-1" style={{ fontSize: '0.7rem', color: activeWs.gold, letterSpacing: '0.1em' }}>
                      <span style={{ width: 16, height: 1, background: activeWs.gold, opacity: 0.55 }} />
                      <span>RESTAURANT ERP</span>
                      <span style={{ width: 16, height: 1, background: activeWs.gold, opacity: 0.55 }} />
                    </div>
                  </div>
                </div>

                {/* Main Headline */}
                <div style={{ maxWidth: 400 }}>
                  <h1 className="fw-bold font-display mb-3" style={{ fontSize: 'clamp(1.85rem, 2.7vw, 2.55rem)', lineHeight: 1.14 }}>
                    Where Great Food Meets{' '}
                    <span className="bl-gradient-text fst-italic">Smart Management.</span>
                  </h1>
                  <div
                    className="mb-3"
                    style={{
                      width: 140,
                      height: 3,
                      borderRadius: 99,
                      background: `linear-gradient(90deg, ${activeWs.gold} 0%, ${activeWs.accent} 100%)`,
                    }}
                  />
                  <p className="small mb-0" style={{ color: '#E2E8F0', lineHeight: 1.65, fontSize: '0.88rem' }}>
                    Experience intelligent restaurant management with powerful tools for operations, analytics, orders, and business growth.
                  </p>
                </div>
              </div>

              {/* Three Translucent Feature Cards */}
              <div className="row g-2.5 position-relative mt-4" style={{ zIndex: 2 }}>
                {[
                  { icon: UtensilsCrossed, title: 'Smart Restaurant Operations' },
                  { icon: BarChart3, title: 'Real-Time Business Analytics' },
                  { icon: ClipboardList, title: 'Intelligent Order Management' },
                ].map((feat, idx) => {
                  const FIcon = feat.icon;
                  return (
                    <motion.div
                      key={feat.title}
                      initial={reduce ? false : { opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.15 + idx * 0.08, duration: 0.35 }}
                      className="col-sm-4"
                    >
                      <div className="bl-feature-card text-center h-100 d-flex flex-column align-items-center justify-content-center gap-2">
                        <div
                          className="rounded-circle d-flex align-items-center justify-content-center"
                          style={{
                            width: 38,
                            height: 38,
                            background: `${activeWs.accent}33`,
                            border: `1px solid ${activeWs.accent}88`,
                            color: activeWs.gold,
                          }}
                        >
                          <FIcon size={17} />
                        </div>
                        <div className="fw-semibold" style={{ fontSize: '0.76rem', color: '#F8FAFC', lineHeight: 1.3 }}>
                          {feat.title}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* RIGHT PANEL — LOGIN INTERFACE */}
          <div className="col-lg-6 d-flex">
            <div className="bl-panel w-100 p-4 p-xl-5 d-flex flex-column justify-content-between">
              <div>
                {/* Top Header & Online Status */}
                <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-4">
                  <div className="d-flex align-items-center gap-2.5">
                    <GoldenLogo size={42} color={activeWs.gold} />
                    <div>
                      <div className="fw-bold font-display fs-5 lh-1">
                        <span className="text-white">Burger </span>
                        <span style={{ color: activeWs.accent }}>Layers</span>
                      </div>
                      <div style={{ fontSize: '0.67rem', color: activeWs.gold, letterSpacing: '0.09em' }} className="mt-0.5">
                        {activeWs.title.toUpperCase()}
                      </div>
                    </div>
                  </div>

                  <div
                    className="d-inline-flex align-items-center gap-2 px-3 py-1.5 rounded-pill"
                    style={{
                      background: 'rgba(16, 185, 129, 0.12)',
                      border: '1px solid rgba(16, 185, 129, 0.35)',
                      color: '#6EE7B7',
                      fontSize: '0.75rem',
                      fontWeight: 600,
                    }}
                  >
                    <span className="rounded-circle pulse-live" style={{ width: 8, height: 8, background: '#10B981' }} />
                    <span>Restaurant Online</span>
                  </div>
                </div>

                {/* Already Signed-In Quick Launch */}
                {isAlreadyAuthorized && (
                  <div
                    className="p-2.5 px-3 rounded-3 mb-3 d-flex flex-wrap align-items-center justify-content-between gap-2"
                    style={{ background: `${activeWs.accent}2A`, border: `1px solid ${activeWs.accent}` }}
                  >
                    <span className="small">
                      Signed in as <strong>{user.name}</strong>
                    </span>
                    <button
                      type="button"
                      className="btn btn-sm fw-bold px-3 text-white"
                      style={{ background: activeWs.accent, border: 0, borderRadius: 10 }}
                      onClick={() => navigate(activeWs.targetRoute)}
                    >
                      Launch {activeWs.title} →
                    </button>
                  </div>
                )}

                {/* Welcome Heading */}
                <div className="mb-3">
                  <h2 className="fw-bold font-display mb-1 text-white">Welcome Back! 👋</h2>
                  <p className="small mb-0" style={{ color: '#CBD5E1' }}>
                    Sign in to <strong style={{ color: activeWs.gold }}>{activeWs.title}</strong> workspace
                  </p>
                </div>

                {/* Login Form */}
                <form onSubmit={handleSubmit}>
                  <div className="mb-3">
                    <div className="position-relative">
                      <Mail size={16} className="position-absolute top-50 translate-middle-y" style={{ left: 15, color: activeWs.gold, zIndex: 2 }} />
                      <input
                        id="bl-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        className="bl-input"
                        placeholder="Email Address"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="mb-3">
                    <div className="position-relative">
                      <Lock size={16} className="position-absolute top-50 translate-middle-y" style={{ left: 15, color: activeWs.gold, zIndex: 2 }} />
                      <input
                        id="bl-password"
                        name="password"
                        type={showPwd ? 'text' : 'password'}
                        autoComplete="current-password"
                        className="bl-input"
                        placeholder="Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                      />
                      <button
                        type="button"
                        className="btn btn-link position-absolute top-50 end-0 translate-middle-y text-decoration-none p-2"
                        style={{ color: '#CBD5E1' }}
                        onClick={() => setShowPwd((s) => !s)}
                        aria-label={showPwd ? 'Hide password' : 'Show password'}
                      >
                        {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>

                  <div className="d-flex align-items-center justify-content-between mb-3">
                    <label className="d-flex align-items-center gap-2 small" style={{ color: '#CBD5E1', cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        className="form-check-input mt-0"
                        style={{ backgroundColor: rememberMe ? activeWs.accent : 'transparent', borderColor: activeWs.accent }}
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                      />
                      <span>Remember Me</span>
                    </label>

                    <button
                      type="button"
                      className="btn btn-link btn-sm p-0 text-decoration-none fw-semibold d-inline-flex align-items-center gap-1"
                      style={{ color: activeWs.gold, fontSize: '0.82rem' }}
                      onClick={() => setForgotOpen(true)}
                    >
                      <Lock size={12} /> Forgot Password?
                    </button>
                  </div>

                  <motion.button
                    whileHover={reduce ? undefined : { y: -2 }}
                    whileTap={reduce ? undefined : { scale: 0.985 }}
                    type="submit"
                    disabled={submitting}
                    className="bl-submit-btn"
                  >
                    <span>{submitting ? 'Signing In...' : `Sign In to ${activeWs.title}`}</span>
                    <ArrowRight size={17} />
                  </motion.button>
                </form>
              </div>

              {/* Workspace Selection */}
              <div className="mt-4">
                <div className="d-flex align-items-center gap-2 mb-2">
                  <span className="flex-grow-1" style={{ height: 1, background: 'rgba(255, 255, 255, 0.14)' }} />
                  <span className="small" style={{ color: '#CBD5E1', fontSize: '0.74rem' }}>or</span>
                  <span className="flex-grow-1" style={{ height: 1, background: 'rgba(255, 255, 255, 0.14)' }} />
                </div>

                <div className="text-center small fw-semibold mb-2.5" style={{ color: '#F8FAFC', fontSize: '0.78rem' }}>
                  <span style={{ color: activeWs.gold }}>✦</span> Select Your Workspace <span style={{ color: activeWs.gold }}>✦</span>
                </div>

                <div className="row g-2">
                  {WORKSPACES.map((ws) => {
                    const WIcon = ws.icon;
                    const active = selectedKey === ws.key;
                    return (
                      <div key={ws.key} className="col-6 col-sm-3">
                        <motion.div
                          whileHover={reduce ? undefined : { y: -3 }}
                          whileTap={reduce ? undefined : { scale: 0.97 }}
                          role="button"
                          tabIndex={0}
                          onClick={() => selectWorkspace(ws)}
                          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') selectWorkspace(ws); }}
                          className="bl-role-card position-relative h-100 d-flex flex-column align-items-center justify-content-center"
                          style={{
                            background: ws.bg,
                            border: `1.5px solid ${active ? ws.border : 'rgba(255, 255, 255, 0.14)'}`,
                            boxShadow: active ? ws.glow : '0 8px 18px rgba(0, 0, 0, 0.35)',
                          }}
                        >
                          {active && (
                            <span
                              className="position-absolute top-0 end-0 m-1.5 rounded-circle d-flex align-items-center justify-content-center"
                              style={{ width: 16, height: 16, background: '#FFFFFF', color: ws.accent }}
                            >
                              <Check size={11} strokeWidth={3} />
                            </span>
                          )}
                          <WIcon size={20} style={{ color: ws.iconColor }} className="mb-1.5" />
                          <div className="fw-bold text-white" style={{ fontSize: '0.75rem', lineHeight: 1.2 }}>
                            {ws.title}
                          </div>
                          <div style={{ fontSize: '0.65rem', color: '#CBD5E1' }} className="mt-0.5">
                            {ws.subtitle}
                          </div>
                        </motion.div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Bottom Full-Width Footer */}
      <footer className="bl-footer py-2.5 px-3 px-md-5">
        <div className="container-fluid d-flex flex-wrap align-items-center justify-content-between gap-2" style={{ maxWidth: 1380 }}>
          <div className="d-flex align-items-center gap-2 small">
            <GoldenLogo size={28} color={activeWs.gold} />
            <span className="fw-bold">
              <span className="text-white">Burger </span>
              <span style={{ color: activeWs.accent }}>Layers</span>
            </span>
            <span style={{ color: 'rgba(255,255,255,0.25)' }}>|</span>
            <span style={{ color: '#CBD5E1', fontSize: '0.78rem' }}>Smart Restaurant Management Solution</span>
          </div>

          <div className="d-flex flex-wrap align-items-center gap-3 small" style={{ color: '#CBD5E1', fontSize: '0.76rem' }}>
            <span className="d-inline-flex align-items-center gap-1.5">
              <ShieldCheck size={14} style={{ color: activeWs.gold }} /> Secure &amp; Encrypted
            </span>
            <span style={{ color: 'rgba(255,255,255,0.25)' }}>|</span>
            <span className="d-inline-flex align-items-center gap-1.5">
              <Headphones size={14} style={{ color: activeWs.gold }} /> 24/7 Support
            </span>
            <span style={{ color: 'rgba(255,255,255,0.25)' }}>|</span>
            <span className="d-inline-flex align-items-center gap-1.5">
              <TrendingUp size={14} style={{ color: activeWs.gold }} /> Grow Your Business
            </span>
          </div>
        </div>
      </footer>

      <Modal open={forgotOpen} onClose={() => setForgotOpen(false)} title="Reset Password" subtitle="Request a staff password reset link">
        <form onSubmit={handleForgot}>
          <p className="small text-muted">Enter your staff email address to request a password reset.</p>
          <input
            type="email"
            className="form-control mb-3"
            placeholder="staff@aureliaerp.com"
            value={forgotEmail}
            onChange={(e) => setForgotEmail(e.target.value)}
            required
          />
          <button
            type="submit"
            className="btn btn-sm fw-semibold text-white"
            style={{ background: activeWs.accent, border: 0 }}
          >
            Send Reset Instructions
          </button>
        </form>
      </Modal>
    </div>
  );
}
