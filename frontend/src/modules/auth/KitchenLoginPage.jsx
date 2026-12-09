import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeftRight,
  ArrowRight,
  ChefHat,
  Clock,
  Eye,
  EyeOff,
  Flame,
  Headphones,
  Home,
  Lock,
  LogIn,
  Mail,
  PackageCheck,
  ShieldCheck,
  TrendingUp,
  UtensilsCrossed,
} from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { getApiError } from '../../utils/format';
import api from '../../api/client';
import Modal from '../../components/common/Modal';

const KITCHEN_PILLARS = [
  {
    icon: Flame,
    title: 'Live KOT Queue',
    desc: 'Instant ticket sync from POS & floor tables',
  },
  {
    icon: Clock,
    title: 'Station Prep Timers',
    desc: 'Track cooking durations & priority courses',
  },
  {
    icon: PackageCheck,
    title: 'One-Tap Pass Dispatch',
    desc: 'Notify servers the second dishes are ready',
  },
];

const KITCHEN_SPARKLES = [
  { top: '14%', left: '54%', size: 6, color: '#F59E0B', delay: 0, duration: 3.4 },
  { top: '22%', left: '78%', size: 8, color: '#FCD34D', delay: 0.6, duration: 4.1 },
  { top: '31%', left: '92%', size: 5, color: '#20C997', delay: 1.1, duration: 3.6 },
  { top: '44%', left: '50%', size: 7, color: '#FF8A1E', delay: 0.4, duration: 4.4 },
  { top: '58%', left: '89%', size: 6, color: '#FCD34D', delay: 1.5, duration: 3.8 },
  { top: '69%', left: '53%', size: 8, color: '#20C997', delay: 0.8, duration: 4.2 },
  { top: '78%', left: '86%', size: 5, color: '#F59E0B', delay: 1.9, duration: 3.5 },
  { top: '86%', left: '62%', size: 6, color: '#FCD34D', delay: 0.2, duration: 4.0 },
  { top: '18%', left: '38%', size: 5, color: '#FCD34D', delay: 1.3, duration: 3.9 },
  { top: '64%', left: '42%', size: 6, color: '#FF8A1E', delay: 0.9, duration: 4.3 },
  { top: '82%', left: '16%', size: 5, color: '#F59E0B', delay: 1.6, duration: 3.7 },
  { top: '26%', left: '12%', size: 6, color: '#FCD34D', delay: 0.5, duration: 4.1 },
];

export default function KitchenLoginPage() {
  const { login, logout, user, roleSlug } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const reduce = useReducedMotion();

  const [email, setEmail] = useState('chef@aureliaerp.com');
  const [password, setPassword] = useState('Password@123');
  const [showPwd, setShowPwd] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');

  const isAlreadyKitchen = Boolean(user && ['super_admin', 'restaurant_manager', 'kitchen_chef'].includes(roleSlug));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const loggedUser = await login(email, password);
      const actualRole = loggedUser?.primary_role?.slug;
      if (!['super_admin', 'restaurant_manager', 'kitchen_chef'].includes(actualRole)) {
        await logout();
        addToast('This account does not have Kitchen Display access.', 'error');
        setSubmitting(false);
        return;
      }
      addToast(`Welcome back, ${loggedUser.name}`);
      navigate('/kitchen/display');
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
        backgroundColor: '#061412',
        backgroundImage:
          'linear-gradient(110deg, rgba(6, 14, 13, 0.58) 0%, rgba(6, 14, 13, 0.44) 50%, rgba(5, 13, 14, 0.62) 100%), url("/images/kitchen-bg.jpg")',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        color: '#FFFFFF',
        overflowX: 'hidden',
      }}
    >
      {/* Floating Sparkle & Ember Particles Behind Cards */}
      {!reduce && (
        <div className="position-absolute top-0 start-0 w-100 h-100 overflow-hidden" style={{ pointerEvents: 'none', zIndex: 0 }}>
          <motion.div
            animate={{ opacity: [0.35, 0.6, 0.35], scale: [1, 1.06, 1] }}
            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
            style={{
              position: 'absolute',
              top: '18%',
              right: '10%',
              width: 420,
              height: 420,
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(255, 138, 30, 0.18) 0%, rgba(32, 201, 151, 0.08) 45%, transparent 72%)',
              filter: 'blur(36px)',
            }}
          />
          {KITCHEN_SPARKLES.map((sp, idx) => (
            <motion.span
              key={idx}
              initial={{ opacity: 0.2, y: 0, scale: 0.8 }}
              animate={{
                opacity: [0.15, 0.95, 0.15],
                y: [0, -18, 0],
                scale: [0.75, 1.25, 0.75],
              }}
              transition={{
                duration: sp.duration,
                delay: sp.delay,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              style={{
                position: 'absolute',
                top: sp.top,
                left: sp.left,
                width: sp.size,
                height: sp.size,
                borderRadius: '50%',
                background: sp.color,
                boxShadow: `0 0 ${sp.size * 2.4}px ${sp.color}, 0 0 ${sp.size * 4}px ${sp.color}66`,
              }}
            />
          ))}
        </div>
      )}

      {/* Top Header */}
      <header className="container-xl px-3 px-md-4 pt-3 pb-2 d-flex flex-wrap align-items-center justify-content-between gap-2 position-relative" style={{ zIndex: 1 }}>
        <div className="d-flex align-items-center gap-2.5">
          <div
            className="rounded-3 d-flex align-items-center justify-content-center"
            style={{
              width: 40,
              height: 40,
              background: 'rgba(255, 138, 30, 0.16)',
              border: '1px solid rgba(255, 138, 30, 0.5)',
              color: '#FCD34D',
            }}
          >
            <UtensilsCrossed size={19} />
          </div>
          <div>
            <div className="fw-bold lh-1" style={{ fontSize: '1.15rem' }}>
              Restaurant <span style={{ color: '#FF8A1E' }}>ERP</span>
            </div>
            <div style={{ fontSize: '0.64rem', color: '#FCD34D', letterSpacing: '0.16em' }} className="mt-1 text-uppercase fw-semibold">
              Kitchen Display Suite
            </div>
          </div>
        </div>

        <Link
          to="/"
          className="btn btn-sm rounded-pill px-3 py-1.5 text-decoration-none d-inline-flex align-items-center gap-2 fw-semibold"
          style={{
            background: 'rgba(10, 18, 17, 0.85)',
            border: '1px solid rgba(255, 138, 30, 0.45)',
            color: '#E2E8F0',
          }}
        >
          <Home size={13} style={{ color: '#FF8A1E' }} />
          <span>Website</span>
          <ArrowRight size={13} style={{ color: '#20C997' }} />
        </Link>
      </header>

      {/* Main Executive Two-Column Layout */}
      <main className="container-xl px-3 px-md-4 py-3 my-auto position-relative" style={{ zIndex: 1 }}>
        <div className="row g-4 g-lg-5 align-items-center mx-auto" style={{ maxWidth: 1120 }}>
          {/* LEFT SECTION — UNOBSTRUCTED OVER OPEN KITCHEN BACKGROUND */}
          <motion.div
            className="col-lg-6"
            initial={reduce ? false : { opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          >
            <div
              className="d-inline-flex align-items-center gap-2 px-3 py-1.5 rounded-pill mb-4 small fw-semibold"
              style={{
                background: 'rgba(10, 18, 17, 0.82)',
                border: '1px solid rgba(255, 138, 30, 0.5)',
                color: '#FCD34D',
                fontSize: '0.75rem',
              }}
            >
              <ChefHat size={14} style={{ color: '#FF8A1E' }} />
              <span>KDS Station Active</span>
            </div>

            <h1
              className="fw-bold mb-3"
              style={{
                fontFamily: "'Playfair Display', Georgia, serif",
                fontSize: 'clamp(2.1rem, 3.4vw, 3rem)',
                lineHeight: 1.15,
                textShadow: '0 4px 20px rgba(0, 0, 0, 0.85)',
              }}
            >
              Fire Every Ticket,{' '}
              <span
                className="d-block fst-italic"
                style={{
                  background: 'linear-gradient(90deg, #FF8A1E 0%, #FCD34D 55%, #20C997 100%)',
                  WebkitBackgroundClip: 'text',
                  backgroundClip: 'text',
                  color: 'transparent',
                }}
              >
                Serve on Time.
              </span>
            </h1>

            <p className="mb-4" style={{ color: '#E2E8F0', lineHeight: 1.7, fontSize: '0.96rem', maxWidth: 460, textShadow: '0 2px 12px rgba(0, 0, 0, 0.85)' }}>
              Track live KOT queues, station prep timers, item-level firing status, and instant pass-ready dispatches across every kitchen station.
            </p>

            {/* 3 Sleek Feature Rows */}
            <div className="d-flex flex-column gap-2.5" style={{ maxWidth: 460 }}>
              {KITCHEN_PILLARS.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <motion.div
                    key={item.title}
                    initial={reduce ? false : { opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, delay: 0.14 + idx * 0.08 }}
                    whileHover={reduce ? undefined : { x: 4 }}
                    className="p-3 rounded-3 d-flex align-items-center gap-3"
                    style={{
                      background: 'rgba(8, 16, 15, 0.8)',
                      border: '1px solid rgba(255, 138, 30, 0.4)',
                      boxShadow: '0 10px 24px rgba(0, 0, 0, 0.45)',
                    }}
                  >
                    <div
                      className="rounded-3 d-flex align-items-center justify-content-center flex-shrink-0"
                      style={{
                        width: 40,
                        height: 40,
                        background: 'rgba(255, 138, 30, 0.16)',
                        border: '1px solid rgba(255, 138, 30, 0.45)',
                        color: '#FCD34D',
                      }}
                    >
                      <Icon size={18} />
                    </div>
                    <div>
                      <div className="fw-bold small text-white">{item.title}</div>
                      <div style={{ color: '#CBD5E1', fontSize: '0.76rem' }}>{item.desc}</div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>

          {/* RIGHT CARD — KITCHEN LOGIN CARD */}
          <motion.div
            className="col-lg-6"
            initial={reduce ? false : { opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.45, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          >
            <div
              className="p-4 p-md-5 rounded-4 mx-auto d-flex flex-column justify-content-between"
              style={{
                maxWidth: 460,
                background: 'rgba(8, 16, 15, 0.86)',
                border: '1.5px solid rgba(255, 138, 30, 0.56)',
                boxShadow: '0 24px 60px rgba(0, 0, 0, 0.78), 0 0 32px rgba(255, 138, 30, 0.15)',
              }}
            >
              {/* Top Status Row */}
              <div className="d-flex align-items-center justify-content-between gap-2 mb-3">
                <span
                  className="px-3 py-1 rounded-pill small fw-semibold text-uppercase"
                  style={{
                    background: 'rgba(255, 138, 30, 0.14)',
                    border: '1px solid rgba(255, 138, 30, 0.42)',
                    color: '#FCD34D',
                    fontSize: '0.68rem',
                    letterSpacing: '0.12em',
                  }}
                >
                  Kitchen Chef
                </span>
                <span className="d-inline-flex align-items-center gap-1.5 small" style={{ color: '#6EE7B7', fontSize: '0.75rem' }}>
                  <span className="rounded-circle pulse-live" style={{ width: 7, height: 7, background: '#20C997' }} />
                  KDS Online
                </span>
              </div>

              <div className="my-auto py-2">
                <div className="text-center mb-4">
                  <h2
                    className="fw-bold mb-1 text-white"
                    style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: '1.95rem' }}
                  >
                    Welcome Back
                  </h2>
                  <p className="small mb-0" style={{ color: '#CBD5E1' }}>
                    Sign in to <strong style={{ color: '#FF8A1E' }}>Kitchen Display</strong> workspace
                  </p>
                </div>

                {isAlreadyKitchen && (
                  <div
                    className="p-2.5 px-3 rounded-3 mb-3 d-flex align-items-center justify-content-between gap-2 small"
                    style={{ background: 'rgba(255, 138, 30, 0.16)', border: '1px solid rgba(255, 138, 30, 0.5)' }}
                  >
                    <span>Signed in as <strong>{user.name}</strong></span>
                    <button
                      type="button"
                      className="btn btn-sm fw-bold px-3 text-dark"
                      style={{ background: '#F59E0B', borderRadius: 8 }}
                      onClick={() => navigate('/kitchen/display')}
                    >
                      Open →
                    </button>
                  </div>
                )}

                <form onSubmit={handleSubmit}>
                  <div className="mb-3">
                    <label htmlFor="kitchen-email" className="form-label small fw-semibold" style={{ color: '#CBD5E1' }}>
                      Chef Email
                    </label>
                    <div className="position-relative">
                      <Mail
                        size={16}
                        className="position-absolute top-50 translate-middle-y"
                        style={{ left: 15, color: '#FF8A1E', zIndex: 2 }}
                      />
                      <input
                        id="kitchen-email"
                        type="email"
                        className="form-control"
                        placeholder="chef@aureliaerp.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        style={{
                          background: 'rgba(13, 21, 20, 0.9)',
                          border: '1px solid rgba(255, 138, 30, 0.35)',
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
                    <label htmlFor="kitchen-password" className="form-label small fw-semibold" style={{ color: '#CBD5E1' }}>
                      Password
                    </label>
                    <div className="position-relative">
                      <Lock
                        size={16}
                        className="position-absolute top-50 translate-middle-y"
                        style={{ left: 15, color: '#FF8A1E', zIndex: 2 }}
                      />
                      <input
                        id="kitchen-password"
                        type={showPwd ? 'text' : 'password'}
                        className="form-control"
                        placeholder="Enter your password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        style={{
                          background: 'rgba(13, 21, 20, 0.9)',
                          border: '1px solid rgba(255, 138, 30, 0.35)',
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
                        style={{ color: '#9CA3AF' }}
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
                          backgroundColor: rememberMe ? '#FF8A1E' : 'transparent',
                          borderColor: '#FF8A1E',
                        }}
                      />
                      <span>Remember Me</span>
                    </label>

                    <button
                      type="button"
                      className="btn btn-link btn-sm p-0 text-decoration-none fw-semibold"
                      style={{ color: '#FCD34D' }}
                      onClick={() => setForgotOpen(true)}
                    >
                      Forgot Password?
                    </button>
                  </div>

                  <motion.button
                    whileHover={reduce ? undefined : { y: -2 }}
                    whileTap={reduce ? undefined : { scale: 0.985 }}
                    type="submit"
                    disabled={submitting}
                    className="btn w-100 fw-bold py-2.5 d-inline-flex align-items-center justify-content-center gap-2 text-white"
                    style={{
                      background: 'linear-gradient(90deg, #FF7A1A 0%, #F59E0B 40%, #20C997 100%)',
                      borderRadius: 12,
                      border: 0,
                      fontSize: '0.98rem',
                      boxShadow: '0 10px 26px rgba(255, 122, 26, 0.3)',
                    }}
                  >
                    <LogIn size={17} />
                    <span>{submitting ? 'Signing In...' : 'Sign In to Kitchen Display'}</span>
                  </motion.button>
                </form>
              </div>

              {/* Bottom Switch Strip */}
              <div
                className="pt-3 mt-4 border-top d-flex flex-wrap align-items-center justify-content-between gap-2 small"
                style={{ borderColor: 'rgba(255, 138, 30, 0.22)', color: '#CBD5E1', fontSize: '0.78rem' }}
              >
                <Link to="/login" className="text-decoration-none fw-semibold d-inline-flex align-items-center gap-1" style={{ color: '#FCD34D' }}>
                  <ArrowLeftRight size={13} /> Switch Panel
                </Link>
                <span className="d-inline-flex align-items-center gap-1">
                  <ShieldCheck size={14} style={{ color: '#20C997' }} /> Role-Protected Access
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </main>

      {/* Bottom Footer */}
      <footer
        className="py-3 px-3 px-md-4 border-top position-relative"
        style={{
          zIndex: 1,
          background: 'rgba(5, 11, 12, 0.94)',
          borderColor: 'rgba(255, 138, 30, 0.2)',
        }}
      >
        <div className="container-xl d-flex flex-wrap align-items-center justify-content-between gap-2 small">
          <div className="d-flex align-items-center gap-2">
            <UtensilsCrossed size={15} style={{ color: '#FF8A1E' }} />
            <span className="fw-bold">
              Restaurant <span style={{ color: '#FF8A1E' }}>ERP</span>
            </span>
            <span style={{ color: 'rgba(255, 255, 255, 0.22)' }}>|</span>
            <span style={{ color: '#94A3B8' }}>Kitchen Display System</span>
          </div>

          <div className="d-flex flex-wrap align-items-center gap-3" style={{ color: '#94A3B8' }}>
            <span className="d-inline-flex align-items-center gap-1">
              <ShieldCheck size={13} style={{ color: '#FF8A1E' }} /> Secure &amp; Encrypted
            </span>
            <span className="d-none d-sm-inline" style={{ color: 'rgba(255, 255, 255, 0.18)' }}>|</span>
            <span className="d-inline-flex align-items-center gap-1">
              <Headphones size={13} style={{ color: '#FF8A1E' }} /> 24/7 Support
            </span>
            <span className="d-none d-sm-inline" style={{ color: 'rgba(255, 255, 255, 0.18)' }}>|</span>
            <span className="d-inline-flex align-items-center gap-1">
              <TrendingUp size={13} style={{ color: '#20C997' }} /> Real-Time KDS
            </span>
          </div>
        </div>
      </footer>

      <Modal open={forgotOpen} onClose={() => setForgotOpen(false)} title="Reset Kitchen Password" centerTitle>
        <form onSubmit={handleForgot}>
          <p className="small text-muted mb-3">
            Enter your kitchen staff email address and we will generate a password reset token.
          </p>
          <input
            type="email"
            className="form-control mb-3"
            placeholder="chef@aureliaerp.com"
            value={forgotEmail}
            onChange={(e) => setForgotEmail(e.target.value)}
            required
          />
          <button
            type="submit"
            className="btn w-100 fw-bold text-white"
            style={{ background: 'linear-gradient(90deg, #FF7A1A 0%, #20C997 100%)' }}
          >
            Send Reset Instructions
          </button>
        </form>
      </Modal>
    </div>
  );
}
