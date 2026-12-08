import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Mail, UtensilsCrossed, ShieldCheck, ArrowRight } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { getApiError } from '../../utils/format';
import api from '../../api/client';
import Modal from '../../components/common/Modal';

const DEMO_ACCOUNTS = [
  { label: 'Super Admin', email: 'admin@aureliaerp.com', color: '#C6A15B' },
  { label: 'Manager', email: 'manager@aureliaerp.com', color: '#16866A' },
  { label: 'POS Cashier', email: 'cashier@aureliaerp.com', color: '#E98A36' },
  { label: 'Kitchen Chef', email: 'chef@aureliaerp.com', color: '#4169E1' },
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
      className="min-vh-100 d-flex align-items-center justify-content-center p-3"
      style={{
        background: 'radial-gradient(circle at top right, #252B36 0%, #101010 65%)',
      }}
    >
      <div className="container" style={{ maxWidth: 980 }}>
        <div className="row g-0 rounded-4 overflow-hidden shadow-lg border border-secondary border-opacity-25">
          {/* Brand Left */}
          <div
            className="col-lg-5 p-4 p-lg-5 d-flex flex-column justify-content-between text-light"
            style={{ background: 'linear-gradient(160deg, #171717 0%, #101010 100%)' }}
          >
            <div>
              <div className="d-flex align-items-center gap-2 mb-4">
                <div
                  className="rounded-3 d-flex align-items-center justify-content-center"
                  style={{ width: 44, height: 44, background: '#C6A15B', color: '#101010' }}
                >
                  <UtensilsCrossed size={22} />
                </div>
                <div>
                  <div className="fw-bold font-display fs-5">Aurelia Bistro</div>
                  <div className="small" style={{ color: '#C6A15B', letterSpacing: '0.08em' }}>
                    RESTAURANT ERP • PHASE 1
                  </div>
                </div>
              </div>
              <h2 className="fw-bold font-display mb-3">
                Unified Restaurant Command Center
              </h2>
              <p className="small text-secondary mb-4" style={{ lineHeight: 1.7 }}>
                Single-branch enterprise ERP connecting Super Admin governance, Restaurant Operations,
                high-speed POS billing, and live Kitchen Display workflows.
              </p>
            </div>

            <div>
              <div className="small text-uppercase fw-semibold mb-2" style={{ color: '#C6A15B', fontSize: '0.72rem' }}>
                Quick Staff Sign-In (Password: Password@123)
              </div>
              <div className="d-flex flex-wrap gap-2">
                {DEMO_ACCOUNTS.map((acc) => (
                  <button
                    key={acc.email}
                    type="button"
                    className="btn btn-sm text-light border border-secondary border-opacity-50"
                    style={{ fontSize: '0.75rem' }}
                    onClick={() => {
                      setEmail(acc.email);
                      setPassword('Password@123');
                    }}
                  >
                    <span
                      className="d-inline-block rounded-circle me-1"
                      style={{ width: 7, height: 7, backgroundColor: acc.color }}
                    />
                    {acc.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Form Right */}
          <div className="col-lg-7 p-4 p-lg-5" style={{ background: 'var(--bg-surface)', color: 'var(--text-primary)' }}>
            <div className="d-flex align-items-center gap-2 mb-1 text-muted small">
              <ShieldCheck size={16} style={{ color: '#C6A15B' }} />
              <span>Sanctum Role-Based Authentication</span>
            </div>
            <h3 className="fw-bold font-display mb-4">Staff Portal Sign In</h3>

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label small fw-semibold">Email Address</label>
                <div className="position-relative">
                  <Mail size={16} className="position-absolute top-50 translate-middle-y text-muted" style={{ left: 14 }} />
                  <input
                    type="email"
                    className="form-control ps-5 py-2"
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
                    className="btn btn-link btn-sm p-0 text-decoration-none"
                    onClick={() => setForgotOpen(true)}
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="position-relative">
                  <Lock size={16} className="position-absolute top-50 translate-middle-y text-muted" style={{ left: 14 }} />
                  <input
                    type="password"
                    className="form-control ps-5 py-2"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="btn w-100 py-2 fw-semibold d-flex align-items-center justify-content-center gap-2 mt-4"
                style={{ background: '#C6A15B', color: '#101010' }}
              >
                {submitting ? 'Authenticating...' : 'Sign In to Workspace'}
                <ArrowRight size={17} />
              </button>
            </form>
          </div>
        </div>
      </div>

      <Modal open={forgotOpen} onClose={() => setForgotOpen(false)} title="Reset Password">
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
          <button type="submit" className="btn btn-primary btn-sm">
            Send Reset Instructions
          </button>
        </form>
      </Modal>
    </div>
  );
}
