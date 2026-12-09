import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  Clock,
  Eye,
  EyeOff,
  Headphones,
  Home,
  LayoutGrid,
  Lock,
  LogIn,
  Mail,
  PackageCheck,
  ShieldCheck,
  Sparkles,
  UtensilsCrossed,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { getApiError } from '../../utils/format';
import api from '../../api/client';
import Modal from '../../components/common/Modal';

const MANAGER_PILLARS = [
  {
    icon: LayoutGrid,
    title: 'Floor & Reservations',
    desc: 'Live table occupancy, turns & guest bookings',
  },
  {
    icon: PackageCheck,
    title: 'Menu & Inventory',
    desc: 'Instant dish availability, recipes & suppliers',
  },
  {
    icon: BarChart3,
    title: 'Staff & Daily P&L',
    desc: 'Shift attendance, expenses & revenue pulse',
  },
];

export default function ManagerLoginPage() {
  const { login, logout, user, roleSlug } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('manager@aureliaerp.com');
  const [password, setPassword] = useState('Password@123');
  const [showPwd, setShowPwd] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');

  const isAlreadyManager = Boolean(user && ['super_admin', 'restaurant_manager'].includes(roleSlug));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const loggedUser = await login(email, password);
      const actualRole = loggedUser?.primary_role?.slug;
      if (!['super_admin', 'restaurant_manager'].includes(actualRole)) {
        await logout();
        addToast('This account does not have Restaurant Manager access.', 'error');
        setSubmitting(false);
        return;
      }
      addToast(`Welcome back, ${loggedUser.name}`);
      navigate('/manager/dashboard');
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
      className="min-vh-100 d-flex flex-column justify-content-between position-relative"
      style={{
        backgroundColor: '#02120F',
        backgroundImage:
          'linear-gradient(120deg, rgba(2, 18, 15, 0.56) 0%, rgba(3, 28, 23, 0.44) 50%, rgba(2, 18, 15, 0.58) 100%), url("/images/manager-bg.jpg")',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        color: '#FFFFFF',
        overflowX: 'hidden',
      }}
    >
      {/* Top Bar */}
      <header className="container-xl px-3 px-md-4 pt-3 pb-2 d-flex flex-wrap align-items-center justify-content-between gap-2">
        <div className="d-flex align-items-center gap-2.5">
          <div
            className="rounded-3 d-flex align-items-center justify-content-center"
            style={{
              width: 40,
              height: 40,
              background: 'rgba(22, 168, 121, 0.16)',
              border: '1px solid rgba(22, 168, 121, 0.45)',
              color: '#D6C477',
            }}
          >
            <UtensilsCrossed size={19} />
          </div>
          <div>
            <div className="fw-bold lh-1" style={{ fontSize: '1.15rem', letterSpacing: '-0.01em' }}>
              Restaurant <span style={{ color: '#16A879' }}>ERP</span>
            </div>
            <div style={{ fontSize: '0.64rem', color: '#D6C477', letterSpacing: '0.16em' }} className="mt-1 text-uppercase fw-semibold">
              Manager Suite
            </div>
          </div>
        </div>

        <Link
          to="/"
          className="btn btn-sm rounded-pill px-3 py-1.5 text-decoration-none d-inline-flex align-items-center gap-2 fw-semibold"
          style={{
            background: 'rgba(5, 34, 27, 0.85)',
            border: '1px solid rgba(22, 168, 121, 0.4)',
            color: '#E2E8F0',
          }}
        >
          <Home size={13} style={{ color: '#16A879' }} />
          <span>Website</span>
          <ArrowRight size={13} style={{ color: '#D6C477' }} />
        </Link>
      </header>

      {/* Main Two-Card Executive Showcase */}
      <main className="container-xl px-3 px-md-4 py-3 my-auto">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="row g-4 g-lg-5 align-items-center mx-auto"
          style={{ maxWidth: 1120 }}
        >
          {/* LEFT SECTION — RESTAURANT MANAGER BRANDING & FEATURE CARDS (UNBLURRED OVER BG) */}
          <div className="col-lg-6">
            <div
              className="d-inline-flex align-items-center gap-2 px-3 py-1.5 rounded-pill mb-4 small fw-semibold"
              style={{
                background: 'rgba(3, 24, 19, 0.78)',
                border: '1px solid rgba(22, 168, 121, 0.5)',
                color: '#6EE7B7',
                fontSize: '0.75rem',
              }}
            >
              <Sparkles size={13} style={{ color: '#D6C477' }} />
              <span>Operations Command Center</span>
            </div>

            <h1
              className="fw-bold mb-3"
              style={{
                fontFamily: "'Playfair Display', Georgia, serif",
                fontSize: 'clamp(2rem, 3.4vw, 2.95rem)',
                lineHeight: 1.15,
                textShadow: '0 4px 20px rgba(0, 0, 0, 0.75)',
              }}
            >
              Command Every Table,{' '}
              <span className="d-block fst-italic" style={{ color: '#16A879' }}>
                Delight Every Guest.
              </span>
            </h1>

            <p className="mb-4" style={{ color: '#E2E8F0', lineHeight: 1.7, fontSize: '0.98rem', maxWidth: 480, textShadow: '0 2px 10px rgba(0, 0, 0, 0.8)' }}>
              Coordinate floor seating, live menu availability, inventory procurement, staff attendance, and daily financial performance in one calm workspace.
            </p>

            {/* 3 Clean Feature Cards (Matching AdminLoginPage style in Emerald) */}
            <div className="row g-3">
              {MANAGER_PILLARS.map((item) => {
                const Icon = item.icon;
                return (
                  <div className="col-12 col-sm-4" key={item.title}>
                    <div
                      className="h-100 p-3 rounded-4 text-center d-flex flex-column align-items-center justify-content-center"
                      style={{
                        background: 'rgba(3, 24, 19, 0.78)',
                        border: '1px solid rgba(22, 168, 121, 0.48)',
                        boxShadow: '0 10px 26px rgba(0, 0, 0, 0.45)',
                      }}
                    >
                      <div className="mb-2" style={{ color: '#16A879' }}>
                        <Icon size={22} strokeWidth={2} />
                      </div>
                      <div className="fw-bold small text-white mb-1">{item.title}</div>
                      <div style={{ color: '#CBD5E1', fontSize: '0.72rem', lineHeight: 1.35 }}>
                        {item.desc}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* RIGHT CARD — MANAGER LOGIN CARD (NO BLUR, CRISP EMERALD BORDER) */}
          <div className="col-lg-6">
            <div
              className="p-4 p-md-5 rounded-4 mx-auto d-flex flex-column justify-content-between"
              style={{
                maxWidth: 460,
                background: 'rgba(3, 22, 18, 0.88)',
                border: '1px solid rgba(22, 168, 121, 0.62)',
                boxShadow: '0 24px 60px rgba(0, 0, 0, 0.78), 0 0 28px rgba(22, 168, 121, 0.16)',
              }}
            >
              {/* Top Status Row */}
              <div className="d-flex align-items-center justify-content-between gap-2">
                <span
                  className="px-3 py-1 rounded-pill small fw-semibold text-uppercase"
                  style={{
                    background: 'rgba(214, 196, 119, 0.12)',
                    border: '1px solid rgba(214, 196, 119, 0.35)',
                    color: '#D6C477',
                    fontSize: '0.68rem',
                    letterSpacing: '0.12em',
                  }}
                >
                  Manager Portal
                </span>
                <span className="d-inline-flex align-items-center gap-1.5 small" style={{ color: '#6EE7B7', fontSize: '0.75rem' }}>
                  <span className="rounded-circle pulse-live" style={{ width: 7, height: 7, background: '#16A879' }} />
                  Live Sync
                </span>
              </div>

              {/* Center Form */}
              <div className="my-auto py-3">
                <div className="text-center mb-4">
                  <h2
                    className="fw-bold mb-1 text-white"
                    style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: '1.95rem' }}
                  >
                    Welcome Back
                  </h2>
                  <p className="small mb-0" style={{ color: '#CBD5E1' }}>
                    Sign in to <strong style={{ color: '#16A879' }}>Restaurant Manager</strong> workspace
                  </p>
                </div>

                {isAlreadyManager && (
                  <div
                    className="p-2.5 px-3 rounded-3 mb-3 d-flex align-items-center justify-content-between gap-2 small"
                    style={{ background: 'rgba(22, 168, 121, 0.16)', border: '1px solid rgba(22, 168, 121, 0.5)' }}
                  >
                    <span>Signed in as <strong>{user.name}</strong></span>
                    <button
                      type="button"
                      className="btn btn-sm fw-bold px-3"
                      style={{ background: '#16A879', color: '#031C17', borderRadius: 8 }}
                      onClick={() => navigate('/manager/dashboard')}
                    >
                      Open →
                    </button>
                  </div>
                )}

                <form onSubmit={handleSubmit}>
                  <div className="mb-3">
                    <label htmlFor="mgr-email" className="form-label small fw-semibold" style={{ color: '#CBD5E1' }}>
                      Manager Email
                    </label>
                    <div className="position-relative">
                      <Mail
                        size={16}
                        className="position-absolute top-50 translate-middle-y"
                        style={{ left: 15, color: '#16A879', zIndex: 2 }}
                      />
                      <input
                        id="mgr-email"
                        type="email"
                        className="form-control"
                        placeholder="manager@aureliaerp.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        style={{
                          background: 'rgba(2, 18, 15, 0.78)',
                          border: '1px solid rgba(22, 168, 121, 0.38)',
                          color: '#FFFFFF',
                          paddingLeft: 42,
                          paddingTop: 12,
                          paddingBottom: 12,
                          borderRadius: 12,
                        }}
                      />
                    </div>
                  </div>

                  <div className="mb-3">
                    <label htmlFor="mgr-password" className="form-label small fw-semibold" style={{ color: '#CBD5E1' }}>
                      Password
                    </label>
                    <div className="position-relative">
                      <Lock
                        size={16}
                        className="position-absolute top-50 translate-middle-y"
                        style={{ left: 15, color: '#16A879', zIndex: 2 }}
                      />
                      <input
                        id="mgr-password"
                        type={showPwd ? 'text' : 'password'}
                        className="form-control"
                        placeholder="Enter your password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        style={{
                          background: 'rgba(2, 18, 15, 0.78)',
                          border: '1px solid rgba(22, 168, 121, 0.38)',
                          color: '#FFFFFF',
                          paddingLeft: 42,
                          paddingRight: 42,
                          paddingTop: 12,
                          paddingBottom: 12,
                          borderRadius: 12,
                        }}
                      />
                      <button
                        type="button"
                        className="btn btn-sm position-absolute top-50 translate-middle-y end-0 me-2 p-1 border-0"
                        style={{ color: '#94A3B8' }}
                        onClick={() => setShowPwd((s) => !s)}
                        aria-label={showPwd ? 'Hide password' : 'Show password'}
                      >
                        {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>

                  <div className="d-flex align-items-center justify-content-between mb-4 small">
                    <label className="d-flex align-items-center gap-2" style={{ color: '#CBD5E1', cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        className="form-check-input mt-0"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        style={{
                          backgroundColor: rememberMe ? '#16A879' : 'transparent',
                          borderColor: '#16A879',
                        }}
                      />
                      <span>Remember Me</span>
                    </label>

                    <button
                      type="button"
                      className="btn btn-link btn-sm p-0 text-decoration-none fw-semibold"
                      style={{ color: '#D6C477' }}
                      onClick={() => setForgotOpen(true)}
                    >
                      Forgot Password?
                    </button>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn w-100 fw-bold py-2.5 d-inline-flex align-items-center justify-content-center gap-2"
                    style={{
                      background: 'linear-gradient(90deg, #16A879 0%, #52BA7B 55%, #D6C477 100%)',
                      color: '#031C17',
                      borderRadius: 12,
                      border: 0,
                      fontSize: '0.98rem',
                      boxShadow: '0 10px 26px rgba(22, 168, 121, 0.32)',
                    }}
                  >
                    <LogIn size={17} />
                    <span>{submitting ? 'Signing In...' : 'Sign In to Manager Panel'}</span>
                  </button>
                </form>
              </div>

              {/* Bottom Switch Strip */}
              <div
                className="pt-3 border-top d-flex flex-wrap align-items-center justify-content-between gap-2 small"
                style={{ borderColor: 'rgba(22, 168, 121, 0.2)', color: '#94A3B8', fontSize: '0.78rem' }}
              >
                <Link to="/login" className="text-decoration-none fw-semibold" style={{ color: '#D6C477' }}>
                  ← Switch Panel
                </Link>
                <span className="d-inline-flex align-items-center gap-1">
                  <ShieldCheck size={14} style={{ color: '#16A879' }} /> Role-Protected Access
                </span>
              </div>
            </div>
          </div>
        </motion.div>
      </main>

      {/* Footer */}
      <footer
        className="py-3 px-3 px-md-4 border-top"
        style={{
          background: 'rgba(2, 14, 12, 0.94)',
          borderColor: 'rgba(22, 168, 121, 0.2)',
        }}
      >
        <div className="container-xl d-flex flex-wrap align-items-center justify-content-between gap-2 small">
          <div className="d-flex align-items-center gap-2">
            <UtensilsCrossed size={15} style={{ color: '#16A879' }} />
            <span className="fw-bold">
              Restaurant <span style={{ color: '#16A879' }}>ERP</span>
            </span>
            <span style={{ color: 'rgba(255, 255, 255, 0.22)' }}>|</span>
            <span style={{ color: '#94A3B8' }}>Operations Management Suite</span>
          </div>

          <div className="d-flex flex-wrap align-items-center gap-3" style={{ color: '#94A3B8' }}>
            <span className="d-inline-flex align-items-center gap-1">
              <ShieldCheck size={13} style={{ color: '#16A879' }} /> Encrypted Session
            </span>
            <span className="d-none d-sm-inline" style={{ color: 'rgba(255, 255, 255, 0.18)' }}>|</span>
            <span className="d-inline-flex align-items-center gap-1">
              <Headphones size={13} style={{ color: '#16A879' }} /> 24/7 Support
            </span>
            <span className="d-none d-sm-inline" style={{ color: 'rgba(255, 255, 255, 0.18)' }}>|</span>
            <span className="d-inline-flex align-items-center gap-1">
              <Clock size={13} style={{ color: '#D6C477' }} /> Real-Time Sync
            </span>
          </div>
        </div>
      </footer>

      <Modal open={forgotOpen} onClose={() => setForgotOpen(false)} title="Reset Manager Password" centerTitle>
        <form onSubmit={handleForgot}>
          <p className="small text-muted mb-3">
            Enter your manager email address and we will generate a password reset token.
          </p>
          <input
            type="email"
            className="form-control mb-3"
            placeholder="manager@aureliaerp.com"
            value={forgotEmail}
            onChange={(e) => setForgotEmail(e.target.value)}
            required
          />
          <button
            type="submit"
            className="btn w-100 fw-bold"
            style={{ background: 'linear-gradient(90deg, #16A879 0%, #D6C477 100%)', color: '#031C17' }}
          >
            Send Reset Instructions
          </button>
        </form>
      </Modal>
    </div>
  );
}
