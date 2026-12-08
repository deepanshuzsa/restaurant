import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  ChefHat,
  Crown,
  Eye,
  EyeOff,
  Lock,
  Mail,
  MonitorPlay,
  ShieldCheck,
  Sparkles,
  Store,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { getApiError } from '../../utils/format';
import api from '../../api/client';
import Modal from '../../components/common/Modal';

export const PANEL_CONFIGS = {
  superadmin: {
    key: 'superadmin',
    path: '/superadmin',
    badge: 'EXECUTIVE GOVERNANCE',
    title: 'Super Admin Portal',
    headline: 'Enterprise Command, Perfected.',
    description:
      'Centralized governance for user provisioning, role-based access control, financial P&L telemetry, and system configuration.',
    features: [
      'Full RBAC & Audit Trail Governance',
      'Real-Time Revenue & Expense Analytics',
      'System-Wide Tax, Currency & Branding',
    ],
    icon: Crown,
    allowedRoles: ['super_admin'],
    targetRoute: '/admin/dashboard',
    demoEmail: 'admin@aureliaerp.com',
    demoLabel: 'Super Admin',
    colors: {
      pageBg:
        'radial-gradient(circle at 18% 18%, rgba(115, 87, 246, 0.24) 0%, transparent 48%), radial-gradient(circle at 85% 82%, rgba(244, 185, 66, 0.16) 0%, transparent 45%), #0B1020',
      leftBg: 'linear-gradient(155deg, #10172A 0%, #292C64 58%, #4C35B0 100%)',
      accent: '#7357F6',
      accentSecondary: '#F4B942',
      accentSoft: 'rgba(115, 87, 246, 0.18)',
      buttonGradient: 'linear-gradient(135deg, #7357F6 0%, #4169E1 100%)',
      buttonText: '#FFFFFF',
      iconBg: 'linear-gradient(135deg, #F4B942 0%, #E09B1F 100%)',
      iconText: '#10172A',
      borderGlow: 'rgba(115, 87, 246, 0.32)',
    },
  },
  manager: {
    key: 'manager',
    path: '/manager',
    badge: 'HOSPITALITY OPERATIONS',
    title: 'Manager Portal',
    headline: 'Floor & Inventory Intelligence.',
    description:
      'Streamline daily restaurant operations across menu engineering, table reservations, stock control, supplier purchases, and staff shifts.',
    features: [
      'Live Floor, Table & Reservation Control',
      'Recipe Costing & Low-Stock Alerts',
      'Staff Attendance & Expense Tracking',
    ],
    icon: Store,
    allowedRoles: ['super_admin', 'restaurant_manager'],
    targetRoute: '/manager/dashboard',
    demoEmail: 'manager@aureliaerp.com',
    demoLabel: 'Restaurant Manager',
    colors: {
      pageBg:
        'radial-gradient(circle at 18% 18%, rgba(8, 127, 91, 0.24) 0%, transparent 48%), radial-gradient(circle at 85% 82%, rgba(15, 118, 110, 0.2) 0%, transparent 45%), #071311',
      leftBg: 'linear-gradient(155deg, #064E3B 0%, #087F5B 55%, #0F766E 100%)',
      accent: '#087F5B',
      accentSecondary: '#34D399',
      accentSoft: 'rgba(8, 127, 91, 0.18)',
      buttonGradient: 'linear-gradient(135deg, #087F5B 0%, #0F766E 100%)',
      buttonText: '#FFFFFF',
      iconBg: 'linear-gradient(135deg, #34D399 0%, #087F5B 100%)',
      iconText: '#FFFFFF',
      borderGlow: 'rgba(52, 211, 153, 0.28)',
    },
  },
  pos: {
    key: 'pos',
    path: '/pos',
    badge: 'HIGH-VELOCITY BILLING',
    title: 'POS Terminal',
    headline: 'Fast Service, Zero Friction.',
    description:
      'Built for speed at the counter and tableside—create dine-in, takeaway, or delivery orders, split bills, and settle payments instantly.',
    features: [
      'One-Tap Menu Ordering & Add-ons',
      'Instant KOT Dispatch to Kitchen',
      'Cash, Card & UPI Settlement',
    ],
    icon: MonitorPlay,
    allowedRoles: ['super_admin', 'restaurant_manager', 'pos_cashier'],
    targetRoute: '/pos/terminal',
    demoEmail: 'cashier@aureliaerp.com',
    demoLabel: 'POS Cashier',
    colors: {
      pageBg:
        'radial-gradient(circle at 18% 18%, rgba(234, 88, 12, 0.24) 0%, transparent 48%), radial-gradient(circle at 85% 82%, rgba(136, 19, 55, 0.24) 0%, transparent 45%), #120B0D',
      leftBg: 'linear-gradient(155deg, #18181B 0%, #4C1023 52%, #EA580C 100%)',
      accent: '#EA580C',
      accentSecondary: '#FB923C',
      accentSoft: 'rgba(234, 88, 12, 0.18)',
      buttonGradient: 'linear-gradient(135deg, #EA580C 0%, #881337 100%)',
      buttonText: '#FFFFFF',
      iconBg: 'linear-gradient(135deg, #FB923C 0%, #EA580C 100%)',
      iconText: '#FFFFFF',
      borderGlow: 'rgba(234, 88, 12, 0.32)',
    },
  },
  kitchen: {
    key: 'kitchen',
    path: '/kitchen',
    badge: 'LIVE KDS QUEUE',
    title: 'Kitchen Display Portal',
    headline: 'Precision Kitchen Orchestration.',
    description:
      'High-contrast Kitchen Display System for chefs and line cooks to track incoming tickets, prep times, and ready-to-serve dishes in real time.',
    features: [
      'Real-Time Order Ticket Streaming',
      'Color-Coded Prep & Priority Timers',
      'Instant Status Sync to POS & Floor',
    ],
    icon: ChefHat,
    allowedRoles: ['super_admin', 'restaurant_manager', 'kitchen_chef'],
    targetRoute: '/kitchen/display',
    demoEmail: 'chef@aureliaerp.com',
    demoLabel: 'Kitchen Chef',
    colors: {
      pageBg:
        'radial-gradient(circle at 18% 18%, rgba(65, 105, 225, 0.25) 0%, transparent 48%), radial-gradient(circle at 85% 82%, rgba(99, 102, 241, 0.2) 0%, transparent 45%), #090E1C',
      leftBg: 'linear-gradient(155deg, #0F172A 0%, #172554 55%, #4169E1 100%)',
      accent: '#4169E1',
      accentSecondary: '#818CF8',
      accentSoft: 'rgba(65, 105, 225, 0.2)',
      buttonGradient: 'linear-gradient(135deg, #4169E1 0%, #6366F1 100%)',
      buttonText: '#FFFFFF',
      iconBg: 'linear-gradient(135deg, #6366F1 0%, #4169E1 100%)',
      iconText: '#FFFFFF',
      borderGlow: 'rgba(65, 105, 225, 0.34)',
    },
  },
};

const ALL_PANELS = [
  PANEL_CONFIGS.superadmin,
  PANEL_CONFIGS.manager,
  PANEL_CONFIGS.pos,
  PANEL_CONFIGS.kitchen,
];

export default function PanelLoginPage({ panel = 'superadmin' }) {
  const cfg = PANEL_CONFIGS[panel] || PANEL_CONFIGS.superadmin;
  const Icon = cfg.icon;

  const { user, roleSlug, login, logout } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState(cfg.demoEmail);
  const [password, setPassword] = useState('Password@123');
  const [showPwd, setShowPwd] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');

  const isAlreadyAuthorized = Boolean(user && cfg.allowedRoles.includes(roleSlug));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const loggedUser = await login(email, password);
      const userRole = loggedUser?.primary_role?.slug;
      if (!cfg.allowedRoles.includes(userRole)) {
        await logout();
        addToast(`Access denied: This ${cfg.title} is restricted to authorized ${cfg.demoLabel} roles.`, 'error');
        return;
      }
      addToast(`Welcome back, ${loggedUser.name}`);
      navigate(cfg.targetRoute);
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
    <div
      className="min-vh-100 d-flex flex-column align-items-center justify-content-center p-3 p-md-4 position-relative overflow-hidden"
      style={{ background: cfg.colors.pageBg }}
    >
      <motion.div
        key={cfg.key}
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="container position-relative"
        style={{ maxWidth: 1040 }}
      >
        <div
          className="row g-0 rounded-4 overflow-hidden shadow-lg"
          style={{ border: `1px solid ${cfg.colors.borderGlow}` }}
        >
          {/* Left Panel Brand & Theme Showcase */}
          <div
            className="col-lg-5 p-4 p-lg-5 d-flex flex-column justify-content-between text-light position-relative overflow-hidden"
            style={{ background: cfg.colors.leftBg }}
          >
            <div
              className="position-absolute rounded-circle"
              style={{
                width: 220,
                height: 220,
                top: -70,
                right: -60,
                background: 'rgba(255,255,255,0.08)',
                pointerEvents: 'none',
              }}
            />

            <div className="position-relative">
              <div className="d-flex align-items-center gap-3 mb-4">
                <div
                  className="rounded-3 d-flex align-items-center justify-content-center shadow"
                  style={{
                    width: 50,
                    height: 50,
                    background: cfg.colors.iconBg,
                    color: cfg.colors.iconText,
                  }}
                >
                  <Icon size={24} />
                </div>
                <div>
                  <div className="fw-bold font-display fs-4" style={{ color: '#FFFFFF' }}>
                    {cfg.title}
                  </div>
                  <div
                    className="small fw-semibold d-flex align-items-center gap-1"
                    style={{ color: cfg.colors.accentSecondary, letterSpacing: '0.09em', fontSize: '0.68rem' }}
                  >
                    <Sparkles size={11} /> {cfg.badge}
                  </div>
                </div>
              </div>

              <h2 className="fw-bold font-display mb-3" style={{ color: '#FFFFFF', lineHeight: 1.2 }}>
                {cfg.headline}
              </h2>
              <p className="small mb-4" style={{ color: 'rgba(255, 255, 255, 0.78)', lineHeight: 1.65 }}>
                {cfg.description}
              </p>

              <div className="d-flex flex-column gap-2.5 mb-4">
                {cfg.features.map((feat) => (
                  <div key={feat} className="d-flex align-items-center gap-2 small" style={{ color: 'rgba(255, 255, 255, 0.9)' }}>
                    <CheckCircle2 size={15} style={{ color: cfg.colors.accentSecondary, flexShrink: 0 }} />
                    <span>{feat}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Demo Fill */}
            <div className="position-relative pt-3 border-top" style={{ borderColor: 'rgba(255,255,255,0.16)' }}>
              <div
                className="small text-uppercase fw-bold mb-2"
                style={{ color: cfg.colors.accentSecondary, fontSize: '0.68rem', letterSpacing: '0.08em' }}
              >
                Demo Account (Password: Password@123)
              </div>
              <button
                type="button"
                className="btn btn-sm w-100 text-start p-2.5 rounded-3 d-flex align-items-center justify-content-between"
                style={{
                  background: 'rgba(255, 255, 255, 0.1)',
                  border: '1px solid rgba(255, 255, 255, 0.22)',
                  color: '#FFFFFF',
                }}
                onClick={() => {
                  setEmail(cfg.demoEmail);
                  setPassword('Password@123');
                }}
              >
                <div>
                  <div className="fw-semibold" style={{ fontSize: '0.82rem' }}>{cfg.demoLabel}</div>
                  <div style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.72)' }}>{cfg.demoEmail}</div>
                </div>
                <span className="badge rounded-pill" style={{ background: 'rgba(255,255,255,0.18)', color: '#FFFFFF' }}>
                  Fill
                </span>
              </button>
            </div>
          </div>

          {/* Right Panel Form */}
          <div
            className="col-lg-7 p-4 p-lg-5 d-flex flex-column justify-content-center"
            style={{ background: 'var(--bg-surface, #FFFFFF)', color: 'var(--text-primary, #111827)' }}
          >
            {isAlreadyAuthorized && (
              <div
                className="p-3 rounded-3 mb-4 d-flex flex-wrap align-items-center justify-content-between gap-2"
                style={{ background: cfg.colors.accentSoft, border: `1px solid ${cfg.colors.borderGlow}` }}
              >
                <div className="small">
                  Signed in as <strong>{user.name}</strong> ({user.primary_role?.name})
                </div>
                <button
                  type="button"
                  className="btn btn-sm fw-semibold px-3"
                  style={{ background: cfg.colors.buttonGradient, color: cfg.colors.buttonText, border: 0 }}
                  onClick={() => navigate(cfg.targetRoute)}
                >
                  Open {cfg.title} →
                </button>
              </div>
            )}

            <div className="mb-4">
              <div
                className="d-inline-flex align-items-center gap-1.5 px-2.5 py-1 rounded-pill fw-semibold mb-2"
                style={{ background: cfg.colors.accentSoft, color: cfg.colors.accent, fontSize: '0.74rem' }}
              >
                <ShieldCheck size={14} /> Role-Verified Authentication
              </div>
              <h3 className="fw-bold font-display mb-1">Sign In to {cfg.title}</h3>
              <p className="small mb-0" style={{ color: 'var(--text-muted, #6B7280)' }}>
                Enter your authorized credentials to launch your {cfg.demoLabel} workspace.
              </p>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label small fw-semibold">Email Address</label>
                <div className="position-relative">
                  <Mail size={16} className="position-absolute top-50 translate-middle-y" style={{ left: 14, color: 'var(--text-muted)' }} />
                  <input
                    type="email"
                    className="form-control ps-5 py-2.5"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="mb-3">
                <div className="d-flex justify-content-between align-items-center">
                  <label className="form-label small fw-semibold">Password</label>
                  <button
                    type="button"
                    className="btn btn-link btn-sm p-0 text-decoration-none fw-semibold"
                    style={{ color: cfg.colors.accent, fontSize: '0.8rem' }}
                    onClick={() => setForgotOpen(true)}
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="position-relative">
                  <Lock size={16} className="position-absolute top-50 translate-middle-y" style={{ left: 14, color: 'var(--text-muted)' }} />
                  <input
                    type={showPwd ? 'text' : 'password'}
                    className="form-control ps-5 pe-5 py-2.5"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    className="btn btn-link position-absolute top-50 end-0 translate-middle-y text-decoration-none p-2"
                    style={{ color: 'var(--text-muted)' }}
                    onClick={() => setShowPwd((s) => !s)}
                    aria-label={showPwd ? 'Hide password' : 'Show password'}
                  >
                    {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="btn w-100 py-2.5 fw-bold d-flex align-items-center justify-content-center gap-2 mt-4 shadow-sm"
                style={{
                  background: cfg.colors.buttonGradient,
                  color: cfg.colors.buttonText,
                  border: 'none',
                  borderRadius: 12,
                }}
              >
                {submitting ? 'Authenticating...' : `Sign In to ${cfg.title}`}
                <ArrowRight size={17} />
              </button>
            </form>

            {/* Panel Switcher Strip */}
            <div className="mt-4 pt-3 border-top" style={{ borderColor: 'var(--border-color)' }}>
              <div className="small mb-2 fw-semibold" style={{ color: 'var(--text-muted)', fontSize: '0.74rem' }}>
                Switch Staff Portal:
              </div>
              <div className="d-flex flex-wrap gap-2">
                {ALL_PANELS.map((p) => {
                  const PIcon = p.icon;
                  const active = p.key === cfg.key;
                  return (
                    <Link
                      key={p.key}
                      to={p.path}
                      className="btn btn-sm d-inline-flex align-items-center gap-1.5 rounded-pill px-3"
                      style={{
                        background: active ? p.colors.accentSoft : 'var(--bg-surface-alt)',
                        color: active ? p.colors.accent : 'var(--text-secondary)',
                        border: `1px solid ${active ? p.colors.accent : 'var(--border-color)'}`,
                        fontWeight: active ? 700 : 500,
                        fontSize: '0.76rem',
                      }}
                    >
                      <PIcon size={13} /> {p.demoLabel}
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </motion.div>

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
            className="btn btn-sm fw-semibold"
            style={{ background: cfg.colors.buttonGradient, color: cfg.colors.buttonText, border: 0 }}
          >
            Send Reset Instructions
          </button>
        </form>
      </Modal>
    </div>
  );
}
