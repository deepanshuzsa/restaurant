import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ChefHat,
  Crown,
  Home,
  MonitorPlay,
  ShieldCheck,
  ShoppingCart,
  ThumbsUp,
  Users,
  Utensils,
} from 'lucide-react';
import { motion } from 'framer-motion';

const PANELS = [
  {
    key: 'admin',
    to: '/admin',
    roleTag: 'Super Admin',
    title: 'Admin Panel',
    desc: 'Manage users, roles, reports & complete system settings',
    gradient: 'linear-gradient(145deg, #7357F6 0%, #4169E1 100%)',
    btnBg: 'linear-gradient(135deg, #7357F6 0%, #4169E1 100%)',
    badgeBg: '#4F46E5',
    tagBg: 'rgba(115, 87, 246, 0.12)',
    tagColor: '#5B46E8',
    MainIcon: Crown,
    BadgeIcon: ShieldCheck,
  },
  {
    key: 'manager',
    to: '/manager',
    roleTag: 'Operations',
    title: 'Manager Panel',
    desc: 'Control menu, floor tables, inventory, staff & finance',
    gradient: 'linear-gradient(145deg, #16A879 0%, #059669 100%)',
    btnBg: 'linear-gradient(135deg, #16A879 0%, #059669 100%)',
    badgeBg: '#059669',
    tagBg: 'rgba(22, 168, 121, 0.12)',
    tagColor: '#059669',
    MainIcon: Users,
    BadgeIcon: Users,
  },
  {
    key: 'pos',
    to: '/pos',
    roleTag: 'Billing & KOT',
    title: 'POS Panel',
    desc: 'Fast dine-in, takeaway billing & split payments',
    gradient: 'linear-gradient(145deg, #FB923C 0%, #EA580C 100%)',
    btnBg: 'linear-gradient(135deg, #F97316 0%, #EA580C 100%)',
    badgeBg: '#EA580C',
    tagBg: 'rgba(234, 88, 12, 0.12)',
    tagColor: '#EA580C',
    MainIcon: MonitorPlay,
    BadgeIcon: ShoppingCart,
  },
  {
    key: 'kitchen',
    to: '/kitchen',
    roleTag: 'Live KDS',
    title: 'Kitchen Panel',
    desc: 'Track live KOT tickets, prep timers & order dispatch',
    gradient: 'linear-gradient(145deg, #8B5CF6 0%, #5B21B6 100%)',
    btnBg: 'linear-gradient(135deg, #8B5CF6 0%, #6D28D9 100%)',
    badgeBg: '#6D28D9',
    tagBg: 'rgba(124, 58, 237, 0.12)',
    tagColor: '#6D28D9',
    MainIcon: ChefHat,
    BadgeIcon: ChefHat,
  },
];

export default function PortalSelectPage() {
  return (
    <div
      className="min-vh-100 d-flex flex-column justify-content-between position-relative overflow-hidden"
      style={{
        backgroundImage:
          'linear-gradient(180deg, rgba(10, 12, 18, 0.72) 0%, rgba(10, 12, 18, 0.86) 100%), url("/images/admin-interior.jpg")',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        color: '#FFFFFF',
      }}
    >
      {/* Top-Right Back to Website Pill */}
      <div className="container-xl px-3 pt-3 d-flex justify-content-end position-relative" style={{ zIndex: 3 }}>
        <Link
          to="/"
          className="btn btn-sm rounded-pill px-3 py-1.5 text-decoration-none d-inline-flex align-items-center gap-2 fw-semibold"
          style={{
            background: 'rgba(15, 20, 30, 0.82)',
            border: '1px solid rgba(245, 183, 49, 0.45)',
            color: '#F8FAFC',
          }}
        >
          <Home size={13} style={{ color: '#F5B731' }} />
          <span>Website</span>
        </Link>
      </div>

      {/* Top Brand Header */}
      <div className="container-xl px-3 pt-1 pb-2 text-center position-relative" style={{ zIndex: 2 }}>
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <div className="d-inline-flex flex-column align-items-center mb-1">
            <svg width="68" height="42" viewBox="0 0 96 58" fill="none">
              <path
                d="M26 30 C16 26 16 12 28 11 C31 4 42 2 48 6 C54 2 65 4 68 11 C80 12 80 26 70 30 L68 42 L28 42 Z"
                fill="#FFFFFF"
              />
              <path d="M38 16 V34 M35 16 V22 M41 16 V22" stroke="#111827" strokeWidth="2.4" strokeLinecap="round" />
              <ellipse cx="56" cy="21" rx="4.5" ry="6" fill="#111827" />
              <path d="M56 27 V34" stroke="#111827" strokeWidth="2.4" strokeLinecap="round" />
              <path d="M12 44 Q48 34 86 50" stroke="#F5B731" strokeWidth="4.5" strokeLinecap="round" fill="none" />
            </svg>
          </div>

          <h1
            className="fw-bold mb-1"
            style={{
              fontFamily: "'Plus Jakarta Sans', sans-serif",
              fontSize: 'clamp(1.75rem, 3.2vw, 2.35rem)',
              letterSpacing: '-0.02em',
            }}
          >
            Restaurant <span style={{ color: '#F5B731' }}>ERP</span>
          </h1>
          <div className="d-flex align-items-center justify-content-center gap-3 small" style={{ color: 'rgba(255,255,255,0.82)' }}>
            <span style={{ width: 56, height: 1, background: 'rgba(255,255,255,0.32)' }} />
            <span>Smart Restaurant Management System</span>
            <span style={{ width: 56, height: 1, background: 'rgba(255,255,255,0.32)' }} />
          </div>
        </motion.div>
      </div>

      {/* Main Frosted Glass Portal Selector */}
      <div className="container-xl px-3 py-2 my-auto position-relative" style={{ zIndex: 2 }}>
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.06 }}
          className="rounded-4 p-4 p-lg-4 mx-auto"
          style={{
            maxWidth: 1120,
            background: 'rgba(13, 18, 28, 0.72)',
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
            border: '1px solid rgba(255, 255, 255, 0.14)',
            boxShadow: '0 24px 60px rgba(0, 0, 0, 0.52)',
          }}
        >
          <div className="text-center mb-4">
            <h2 className="fw-bold mb-1" style={{ fontSize: 'clamp(1.3rem, 2.2vw, 1.75rem)' }}>
              Welcome to <span style={{ color: '#F5B731' }}>Restaurant ERP</span>
            </h2>
            <p className="mb-0 small" style={{ color: 'rgba(255,255,255,0.78)' }}>
              Please select your panel to login
            </p>
          </div>

          <div className="row g-3 g-lg-4">
            {PANELS.map((panel, idx) => {
              const BadgeIcon = panel.BadgeIcon;
              const MainIcon = panel.MainIcon;
              return (
                <div className="col-12 col-sm-6 col-lg-3" key={panel.key}>
                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.32, delay: 0.1 + idx * 0.05 }}
                    whileHover={{ y: -6 }}
                    className="h-100 rounded-4 overflow-hidden d-flex flex-column shadow-lg"
                    style={{
                      background: '#FFFFFF',
                      color: '#111827',
                      willChange: 'transform',
                    }}
                  >
                    {/* Gradient Header (clean, zero hairline gap) */}
                    <div
                      className="position-relative d-flex align-items-center justify-content-center overflow-hidden"
                      style={{ background: panel.gradient, height: 116 }}
                    >
                      <span
                        className="position-absolute rounded-circle"
                        style={{
                          width: 120,
                          height: 120,
                          top: -40,
                          right: -30,
                          background: 'rgba(255, 255, 255, 0.14)',
                        }}
                      />
                      <div
                        className="rounded-4 d-flex align-items-center justify-content-center"
                        style={{
                          width: 60,
                          height: 60,
                          marginTop: -8,
                          background: 'rgba(255, 255, 255, 0.2)',
                          border: '1px solid rgba(255, 255, 255, 0.42)',
                          color: '#FFFFFF',
                          boxShadow: '0 8px 20px rgba(0, 0, 0, 0.12)',
                        }}
                      >
                        <MainIcon size={28} strokeWidth={2} />
                      </div>

                      {/* Seamless White Wave (extended -2px down to prevent subpixel seam on hover) */}
                      <svg
                        viewBox="0 0 300 32"
                        preserveAspectRatio="none"
                        className="position-absolute start-0 w-100 d-block"
                        style={{ bottom: -2, height: 22 }}
                      >
                        <path d="M0,14 Q150,34 300,14 L300,32 L0,32 Z" fill="#FFFFFF" />
                      </svg>
                    </div>

                    {/* Floating Center Badge */}
                    <div className="d-flex justify-content-center" style={{ marginTop: -22, position: 'relative', zIndex: 2 }}>
                      <div
                        className="rounded-circle d-flex align-items-center justify-content-center shadow-sm"
                        style={{
                          width: 42,
                          height: 42,
                          background: panel.badgeBg,
                          color: '#FFFFFF',
                          border: '3px solid #FFFFFF',
                        }}
                      >
                        <BadgeIcon size={18} />
                      </div>
                    </div>

                    {/* Card Body */}
                    <div className="p-3 pt-2 pb-4 text-center d-flex flex-column flex-grow-1 justify-content-between">
                      <div>
                        <span
                          className="d-inline-block rounded-pill px-2.5 py-0.5 fw-bold text-uppercase mb-2"
                          style={{
                            fontSize: '0.62rem',
                            letterSpacing: '0.1em',
                            background: panel.tagBg,
                            color: panel.tagColor,
                          }}
                        >
                          {panel.roleTag}
                        </span>
                        <h5 className="fw-bold mb-1" style={{ color: '#0F172A' }}>{panel.title}</h5>
                        <p className="small mb-3" style={{ color: '#475569', fontSize: '0.8rem', minHeight: 38 }}>
                          {panel.desc}
                        </p>
                      </div>
                      <Link
                        to={panel.to}
                        className="btn rounded-pill fw-semibold text-white d-inline-flex align-items-center justify-content-center gap-2 py-2 px-4 text-decoration-none border-0"
                        style={{ background: panel.btnBg, boxShadow: '0 6px 16px rgba(0, 0, 0, 0.14)' }}
                      >
                        Login Now <ArrowRight size={15} />
                      </Link>
                    </div>
                  </motion.div>
                </div>
              );
            })}
          </div>
        </motion.div>
      </div>

      {/* Bottom Trust & Tagline Strip */}
      <div
        className="py-2.5 border-top position-relative"
        style={{
          zIndex: 2,
          background: 'rgba(10, 12, 18, 0.9)',
          borderColor: 'rgba(255, 255, 255, 0.1)',
        }}
      >
        <div className="container-xl px-3 d-flex flex-wrap align-items-center justify-content-between gap-3">
          <div className="d-flex flex-wrap align-items-center gap-4 small mx-auto mx-md-0">
            <span className="d-inline-flex align-items-center gap-2">
              <Utensils size={15} style={{ color: '#F5B731' }} /> Delicious Food
            </span>
            <span className="d-none d-sm-inline" style={{ color: 'rgba(255,255,255,0.25)' }}>|</span>
            <span className="d-inline-flex align-items-center gap-2">
              <ShieldCheck size={15} style={{ color: '#F5B731' }} /> Better Service
            </span>
            <span className="d-none d-sm-inline" style={{ color: 'rgba(255,255,255,0.25)' }}>|</span>
            <span className="d-inline-flex align-items-center gap-2">
              <ThumbsUp size={15} style={{ color: '#F5B731' }} /> Happy Customers
            </span>
          </div>

          <div
            className="mx-auto mx-md-0"
            style={{
              fontFamily: "'Cormorant Garamond', Georgia, serif",
              fontStyle: 'italic',
              fontSize: '1.2rem',
              color: '#F8FAFC',
              borderBottom: '2px solid #F5B731',
              paddingBottom: 2,
            }}
          >
            Good Food... Good Mood...
          </div>
        </div>
      </div>
    </div>
  );
}
