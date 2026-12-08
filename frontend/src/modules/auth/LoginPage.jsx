import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Mail, UtensilsCrossed, ShieldCheck, ArrowRight, Sparkles, CheckCircle2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { getApiError } from '../../utils/format';
import api from '../../api/client';
import Modal from '../../components/common/Modal';

const DEMO_ACCOUNTS = [
  { label: 'Admin Panel', email: 'admin@aureliaerp.com', color: '#C6A15B', role: 'Executive Governance' },
  { label: 'Manager', email: 'manager@aureliaerp.com', color: '#087F5B', role: 'Operations & BI' },
  { label: 'POS Cashier', email: 'cashier@aureliaerp.com', color: '#EA580C', role: 'Hospitality Billing' },
  { label: 'Kitchen Chef', email: 'chef@aureliaerp.com', color: '#4169E1', role: 'Live KDS Queue' },
];

export default function LoginPage() {
  const { login } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('admin@aureliaerp.com');
  const [password, setPassword] = useState('Password@123');
  const [submitting, setSubmitting] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const user = await login(email, password);
      addToast(`Welcome back, ${user.name}`);
      navigate(user.dashboard_route || '/');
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
      className="min-vh-100 d-flex align-items-center justify-content-center p-3 p-md-4 position-relative overflow-hidden"
      style={{
        background: 'radial-gradient(circle at 18% 18%, rgba(198, 161, 91, 0.16) 0%, transparent 45%), radial-gradient(circle at 85% 82%, rgba(8, 127, 91, 0.14) 0%, transparent 45%), #0B0D12',
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="container position-relative"
        style={{ maxWidth: 1040 }}
      >
        <div
          className="row g-0 rounded-4 overflow-hidden shadow-lg"
          style={{ border: '1px solid rgba(250, 248, 243, 0.1)' }}
        >
          {/* Brand Left */}
          <div
            className="col-lg-5 p-4 p-lg-5 d-flex flex-column justify-content-between text-light position-relative overflow-hidden"
            style={{
              background: 'linear-gradient(155deg, #18181B 0%, #111827 65%, #261E12 100%)',
            }}
          >
            <div className="position-relative">
              <div className="d-flex align-items-center gap-3 mb-4">
                <div
                  className="rounded-3 d-flex align-items-center justify-content-center shadow"
                  style={{ width: 48, height: 48, background: 'linear-gradient(135deg, #C6A15B 0%, #E7C98B 100%)', color: '#111827' }}
                >
                  <UtensilsCrossed size={24} />
                </div>
                <div>
                  <div className="fw-bold font-display fs-4" style={{ color: '#FAF8F3' }}>Aurelia Bistro</div>
                  <div className="small fw-semibold d-flex align-items-center gap-1" style={{ color: '#E7C98B', letterSpacing: '0.1em', fontSize: '0.68rem' }}>
                    <Sparkles size={11} /> ENTERPRISE RESTAURANT ERP
                  </div>
                </div>
              </div>

              <h2 className="fw-bold font-display mb-3" style={{ color: '#FAF8F3', lineHeight: 1.2 }}>
                Hospitality Command, Perfected.
              </h2>
              <p className="small mb-4" style={{ color: 'rgba(250, 248, 243, 0.68)', lineHeight: 1.7 }}>
                Unified enterprise platform connecting executive governance, floor &amp; inventory intelligence,
                high-velocity POS billing, and live kitchen orchestration.
              </p>

              <div className="d-flex flex-column gap-2 mb-4">
                {['Real-time Kitchen & POS Sync', 'Role-Based Access Governance', 'Live Inventory & Financial Telemetry'].map((feat) => (
                  <div key={feat} className="d-flex align-items-center gap-2 small" style={{ color: 'rgba(250, 248, 243, 0.85)' }}>
                    <CheckCircle2 size={15} style={{ color: '#C6A15B' }} />
                    <span>{feat}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="position-relative pt-3 border-top" style={{ borderColor: 'rgba(255,255,255,0.1)' }}>
              <div className="small text-uppercase fw-bold mb-2" style={{ color: '#E7C98B', fontSize: '0.68rem', letterSpacing: '0.08em' }}>
                Quick Staff Sign-In (Password: Password@123)
              </div>
              <div className="row g-2">
                {DEMO_ACCOUNTS.map((acc) => {
                  const selected = email === acc.email;
                  return (
                    <div key={acc.email} className="col-6">
                      <button
                        type="button"
                        className="btn btn-sm w-100 text-start p-2 rounded-3"
                        style={{
                          background: selected ? 'rgba(198, 161, 91, 0.16)' : 'rgba(255, 255, 255, 0.04)',
                          border: `1px solid ${selected ? '#C6A15B' : 'rgba(255, 255, 255, 0.1)'}`,
                          color: '#FAF8F3',
                        }}
                        onClick={() => {
                          setEmail(acc.email);
                          setPassword('Password@123');
                        }}
                      >
                        <div className="d-flex align-items-center gap-1.5 fw-semibold" style={{ fontSize: '0.78rem' }}>
                          <span className="rounded-circle flex-shrink-0" style={{ width: 7, height: 7, backgroundColor: acc.color }} />
                          {acc.label}
                        </div>
                        <div style={{ fontSize: '0.66rem', color: 'rgba(250,248,243,0.55)' }}>{acc.role}</div>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Form Right */}
          <div className="col-lg-7 p-4 p-lg-5 d-flex flex-column justify-content-center" style={{ background: 'var(--bg-surface)', color: 'var(--text-primary)' }}>
            <div className="mb-4">
              <div className="erp-badge badge-gold mb-2">
                <ShieldCheck size={14} /> Sanctum Role-Based Authentication
              </div>
              <h3 className="fw-bold font-display mb-1">Staff Portal Sign In</h3>
              <p className="small mb-0" style={{ color: 'var(--text-muted)' }}>
                Sign in with your assigned staff credentials to launch your workspace.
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
                    style={{ color: '#C6A15B', fontSize: '0.8rem' }}
                    onClick={() => setForgotOpen(true)}
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="position-relative">
                  <Lock size={16} className="position-absolute top-50 translate-middle-y" style={{ left: 14, color: 'var(--text-muted)' }} />
                  <input
                    type="password"
                    className="form-control ps-5 py-2.5"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="btn w-100 py-2.5 fw-bold d-flex align-items-center justify-content-center gap-2 mt-4 shadow-sm"
                style={{
                  background: 'linear-gradient(135deg, #C6A15B 0%, #E7C98B 100%)',
                  color: '#111827',
                  border: 'none',
                }}
              >
                {submitting ? 'Authenticating...' : 'Sign In to Workspace'}
                <ArrowRight size={17} />
              </button>
            </form>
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
          <button type="submit" className="btn btn-erp-primary btn-sm">
            Send Reset Instructions
          </button>
        </form>
      </Modal>
    </div>
  );
}
