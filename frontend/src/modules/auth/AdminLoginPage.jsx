import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ConciergeBell,
  Eye,
  EyeOff,
  Headphones,
  Heart,
  Home,
  Lock,
  LogIn,
  Settings,
  ShieldCheck,
  TrendingUp,
  User,
  Users,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { getApiError } from '../../utils/format';
import api from '../../api/client';
import Modal from '../../components/common/Modal';

const FEATURE_CARDS = [
  {
    icon: ConciergeBell,
    title: 'Manage Orders',
    subtitle: 'Track & manage customer orders',
  },
  {
    icon: TrendingUp,
    title: 'View Reports',
    subtitle: 'Get business insights',
  },
  {
    icon: Users,
    title: 'Manage Staff',
    subtitle: 'Control staff access',
  },
  {
    icon: Settings,
    title: 'Easy Settings',
    subtitle: 'Customize system',
  },
];

function RestaurantEmblem({ size = 44 }) {
  return (
    <svg width={size} height={Math.round(size * 0.85)} viewBox="0 0 64 54" fill="none" aria-hidden="true">
      <path
        d="M17 28 C9 25 9 13 19 12 C22 6 29 4 32 7 C35 4 42 6 45 12 C55 13 55 25 47 28 L46 39 H18 Z"
        stroke="#8B5CF6"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <path d="M25 18 V34 M22.5 18 V24 M27.5 18 V24" stroke="#8B5CF6" strokeWidth="2.1" strokeLinecap="round" />
      <ellipse cx="38.5" cy="21.5" rx="3.4" ry="4.5" fill="#8B5CF6" />
      <path d="M38.5 26 V34" stroke="#8B5CF6" strokeWidth="2.1" strokeLinecap="round" />
      <path d="M16 44 H48" stroke="#7357F6" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

export default function AdminLoginPage() {
  const { login, logout, user, roleSlug } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('admin@aureliaerp.com');
  const [password, setPassword] = useState('Password@123');
  const [showPwd, setShowPwd] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');

  const isAlreadyAdmin = Boolean(user && roleSlug === 'super_admin');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const loggedUser = await login(email, password);
      const actualRole = loggedUser?.primary_role?.slug;
      if (actualRole !== 'super_admin') {
        await logout();
        addToast('This account does not have Super Admin access.', 'error');
        setSubmitting(false);
        return;
      }
      addToast(`Welcome back, ${loggedUser.name}`);
      navigate('/admin/dashboard');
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
        backgroundImage:
          'linear-gradient(95deg, rgba(8, 11, 24, 0.92) 0%, rgba(16, 23, 42, 0.78) 55%, rgba(11, 16, 32, 0.68) 100%), url("/images/admin-interior.jpg")',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        color: '#FFFFFF',
        overflowX: 'hidden',
      }}
    >
      {/* Top-Right Back to Website Pill */}
      <div className="container-xl px-3 px-md-4 pt-3 d-flex justify-content-end">
        <Link
          to="/"
          className="btn btn-sm rounded-pill px-3 py-2 text-decoration-none d-inline-flex align-items-center gap-2 fw-semibold"
          style={{
            background: 'rgba(16, 23, 42, 0.85)',
            border: '1px solid rgba(115, 87, 246, 0.5)',
            color: '#FFFFFF',
          }}
        >
          <Home size={14} style={{ color: '#A78BFA' }} />
          <span>Restaurant Website</span>
          <ArrowRight size={14} style={{ color: '#A78BFA' }} />
        </Link>
      </div>

      {/* Main Split-Screen Content */}
      <div className="container-xl px-3 px-md-4 py-4 my-auto">
        <div className="row g-4 g-lg-5 align-items-center">
          {/* LEFT SECTION — RESTAURANT BRANDING & FEATURE CARDS */}
          <div className="col-lg-7">
            {/* Brand Logo + Name */}
            <div className="d-flex align-items-center gap-3 mb-4">
              <RestaurantEmblem size={54} />
              <div>
                <div
                  className="fw-bold lh-1"
                  style={{
                    fontFamily: "'Playfair Display', Georgia, serif",
                    fontSize: '1.9rem',
                    color: '#FFFFFF',
                  }}
                >
                  Restaurant ERP
                </div>
                <div className="d-flex align-items-center gap-2 mt-1" style={{ color: '#A78BFA', fontSize: '0.78rem', letterSpacing: '0.14em' }}>
                  <span style={{ width: 22, height: 1, background: '#7357F6', opacity: 0.75 }} />
                  <span className="text-uppercase fw-semibold">Fine Dining Suite</span>
                  <span style={{ width: 22, height: 1, background: '#7357F6', opacity: 0.75 }} />
                </div>
              </div>
            </div>

            {/* Main Heading */}
            <h1
              className="fw-bold mb-3"
              style={{
                fontFamily: "'Plus Jakarta Sans', sans-serif",
                fontSize: 'clamp(2rem, 3.6vw, 3.1rem)',
                lineHeight: 1.15,
              }}
            >
              Restaurant Management{' '}
              <span className="d-block">
                <span style={{ color: '#8B5CF6' }}>Admin</span> Panel
              </span>
            </h1>

            <p className="mb-4" style={{ color: '#CCCCCC', maxWidth: 540, fontSize: '1rem', lineHeight: 1.65 }}>
              Manage your restaurant operations efficiently with our powerful admin dashboard.
            </p>

            {/* 4 Purple-Bordered Feature Cards */}
            <div className="row g-3">
              {FEATURE_CARDS.map((card) => {
                const Icon = card.icon;
                return (
                  <div className="col-6 col-sm-3" key={card.title}>
                    <div
                      className="h-100 p-3 rounded-4 text-center d-flex flex-column align-items-center justify-content-center"
                      style={{
                        background: 'rgba(16, 23, 42, 0.78)',
                        border: '1px solid rgba(115, 87, 246, 0.48)',
                        backdropFilter: 'blur(10px)',
                        WebkitBackdropFilter: 'blur(10px)',
                        boxShadow: '0 10px 26px rgba(0, 0, 0, 0.45)',
                      }}
                    >
                      <div className="mb-2" style={{ color: '#A78BFA' }}>
                        <Icon size={24} strokeWidth={2} />
                      </div>
                      <div className="fw-bold small text-white mb-1">{card.title}</div>
                      <div style={{ color: '#CCCCCC', fontSize: '0.72rem', lineHeight: 1.35 }}>
                        {card.subtitle}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* RIGHT SECTION — ADMIN LOGIN CARD */}
          <div className="col-lg-5">
            <div
              className="p-4 p-md-5 rounded-4 mx-auto"
              style={{
                maxWidth: 450,
                background: 'rgba(13, 18, 34, 0.94)',
                border: '1px solid rgba(115, 87, 246, 0.62)',
                boxShadow: '0 24px 60px rgba(0, 0, 0, 0.8), 0 0 32px rgba(115, 87, 246, 0.2)',
              }}
            >
              {/* Card Brand Header */}
              <div className="d-flex align-items-center justify-content-center gap-2 mb-3">
                <RestaurantEmblem size={42} />
                <div>
                  <div
                    className="fw-bold lh-1"
                    style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: '1.35rem', color: '#FFFFFF' }}
                  >
                    Restaurant ERP
                  </div>
                  <div className="d-flex align-items-center gap-1 mt-1" style={{ color: '#A78BFA', fontSize: '0.68rem', letterSpacing: '0.12em' }}>
                    <span style={{ width: 14, height: 1, background: '#7357F6', opacity: 0.75 }} />
                    <span className="text-uppercase fw-semibold">Admin Portal</span>
                    <span style={{ width: 14, height: 1, background: '#7357F6', opacity: 0.75 }} />
                  </div>
                </div>
              </div>

              <div className="text-center mb-4">
                <h2 className="fw-bold mb-1 text-white" style={{ fontSize: '1.6rem' }}>
                  Admin Login
                </h2>
                <p className="small mb-0" style={{ color: '#CCCCCC' }}>
                  Please login to access your dashboard.
                </p>
              </div>

              {isAlreadyAdmin && (
                <div
                  className="p-2 px-3 rounded-3 mb-3 d-flex align-items-center justify-content-between gap-2 small"
                  style={{ background: 'rgba(115, 87, 246, 0.16)', border: '1px solid rgba(115, 87, 246, 0.5)' }}
                >
                  <span>Signed in as <strong>{user.name}</strong></span>
                  <button
                    type="button"
                    className="btn btn-sm fw-bold px-3 text-white"
                    style={{ background: 'linear-gradient(135deg, #7357F6 0%, #4169E1 100%)', borderRadius: 8 }}
                    onClick={() => navigate('/admin/dashboard')}
                  >
                    Open →
                  </button>
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label htmlFor="admin-email" className="visually-hidden">Email Address</label>
                  <div className="position-relative">
                    <User
                      size={16}
                      className="position-absolute top-50 translate-middle-y"
                      style={{ left: 15, color: '#A78BFA', zIndex: 2 }}
                    />
                    <input
                      id="admin-email"
                      type="email"
                      className="form-control"
                      placeholder="Enter Email Address"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      style={{
                        background: '#141B30',
                        border: '1px solid rgba(115, 87, 246, 0.28)',
                        color: '#FFFFFF',
                        paddingLeft: 42,
                        paddingTop: 11,
                        paddingBottom: 11,
                        borderRadius: 10,
                      }}
                    />
                  </div>
                </div>

                <div className="mb-3">
                  <label htmlFor="admin-password" className="visually-hidden">Password</label>
                  <div className="position-relative">
                    <Lock
                      size={16}
                      className="position-absolute top-50 translate-middle-y"
                      style={{ left: 15, color: '#A78BFA', zIndex: 2 }}
                    />
                    <input
                      id="admin-password"
                      type={showPwd ? 'text' : 'password'}
                      className="form-control"
                      placeholder="Enter Password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      style={{
                        background: '#141B30',
                        border: '1px solid rgba(115, 87, 246, 0.28)',
                        color: '#FFFFFF',
                        paddingLeft: 42,
                        paddingRight: 42,
                        paddingTop: 11,
                        paddingBottom: 11,
                        borderRadius: 10,
                      }}
                    />
                    <button
                      type="button"
                      className="btn btn-sm position-absolute top-50 translate-middle-y end-0 me-2 p-1 border-0"
                      style={{ color: '#CCCCCC' }}
                      onClick={() => setShowPwd((s) => !s)}
                      aria-label={showPwd ? 'Hide password' : 'Show password'}
                    >
                      {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <div className="d-flex align-items-center justify-content-between mb-4 small">
                  <label className="d-flex align-items-center gap-2" style={{ color: '#CCCCCC', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      className="form-check-input mt-0"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      style={{
                        backgroundColor: rememberMe ? '#7357F6' : 'transparent',
                        borderColor: '#7357F6',
                      }}
                    />
                    <span>Remember Me</span>
                  </label>

                  <button
                    type="button"
                    className="btn btn-link btn-sm p-0 text-decoration-none fw-semibold"
                    style={{ color: '#A78BFA' }}
                    onClick={() => setForgotOpen(true)}
                  >
                    Forgot Password?
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn w-100 fw-bold py-2.5 d-inline-flex align-items-center justify-content-center gap-2 text-white"
                  style={{
                    background: 'linear-gradient(135deg, #7357F6 0%, #4169E1 100%)',
                    borderRadius: 10,
                    boxShadow: '0 8px 24px rgba(115, 87, 246, 0.38)',
                    border: 0,
                    fontSize: '0.98rem',
                  }}
                >
                  <LogIn size={17} />
                  <span>{submitting ? 'Signing In...' : 'Login'}</span>
                </button>
              </form>

              <div className="text-center mt-4">
                <Link
                  to="/"
                  className="small text-decoration-none d-inline-flex align-items-center gap-2 fw-semibold"
                  style={{ color: '#CCCCCC' }}
                >
                  <Home size={14} style={{ color: '#A78BFA' }} /> Back to Website
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Full-Width Dark Footer */}
      <footer
        className="py-3 px-3 px-md-4 border-top"
        style={{
          background: 'rgba(10, 14, 28, 0.96)',
          borderColor: 'rgba(115, 87, 246, 0.24)',
        }}
      >
        <div className="container-xl d-flex flex-wrap align-items-center justify-content-between gap-2 small">
          <div className="d-flex align-items-center gap-2">
            <RestaurantEmblem size={26} />
            <span className="fw-bold text-white">Restaurant ERP</span>
            <span style={{ color: 'rgba(255, 255, 255, 0.25)' }}>|</span>
            <span style={{ color: '#CCCCCC' }}>Admin Panel v1.0</span>
          </div>

          <div className="d-flex flex-wrap align-items-center gap-3" style={{ color: '#CCCCCC' }}>
            <span className="d-inline-flex align-items-center gap-1">
              <ShieldCheck size={14} style={{ color: '#A78BFA' }} /> Secure &amp; Reliable
            </span>
            <span className="d-none d-sm-inline" style={{ color: 'rgba(255, 255, 255, 0.2)' }}>|</span>
            <span className="d-inline-flex align-items-center gap-1">
              <Headphones size={14} style={{ color: '#A78BFA' }} /> 24/7 Support
            </span>
            <span className="d-none d-sm-inline" style={{ color: 'rgba(255, 255, 255, 0.2)' }}>|</span>
            <span className="d-inline-flex align-items-center gap-1">
              <Heart size={14} style={{ color: '#EF4444' }} /> Made with Love
            </span>
          </div>
        </div>
      </footer>

      <Modal open={forgotOpen} onClose={() => setForgotOpen(false)} title="Reset Admin Password" centerTitle>
        <form onSubmit={handleForgot}>
          <p className="small text-muted mb-3">
            Enter your administrator email address and we will generate a password reset token.
          </p>
          <input
            type="email"
            className="form-control mb-3"
            placeholder="admin@aureliaerp.com"
            value={forgotEmail}
            onChange={(e) => setForgotEmail(e.target.value)}
            required
          />
          <button
            type="submit"
            className="btn w-100 fw-bold text-white"
            style={{ background: 'linear-gradient(135deg, #7357F6 0%, #4169E1 100%)' }}
          >
            Send Reset Instructions
          </button>
        </form>
      </Modal>
    </div>
  );
}

