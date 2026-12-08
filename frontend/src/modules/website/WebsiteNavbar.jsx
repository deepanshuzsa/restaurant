import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Flame, Menu, X, Lock, Sparkles } from 'lucide-react';

export default function WebsiteNavbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header
      className="sticky-top border-bottom"
      style={{
        background: 'rgba(11, 13, 18, 0.86)',
        backdropFilter: 'blur(18px)',
        WebkitBackdropFilter: 'blur(18px)',
        borderColor: 'rgba(231, 201, 139, 0.14)',
        zIndex: 1050,
      }}
    >
      <div className="container-xl px-3 px-md-4 py-3 d-flex align-items-center justify-content-between gap-3">
        {/* Brand */}
        <a href="#hero" className="d-flex align-items-center gap-2.5 text-decoration-none">
          <div
            className="rounded-3 d-flex align-items-center justify-content-center shadow"
            style={{
              width: 42,
              height: 42,
              background: 'linear-gradient(135deg, #E89A3C 0%, #D94E28 100%)',
              color: '#0B0D12',
            }}
          >
            <Flame size={21} strokeWidth={2.4} />
          </div>
          <div>
            <div
              className="fw-bold lh-1"
              style={{
                fontFamily: "'Bebas Neue', sans-serif",
                fontSize: '1.55rem',
                letterSpacing: '0.06em',
                color: '#FAF8F3',
              }}
            >
              BURGER LAYERS
            </div>
            <div
              className="fw-semibold text-uppercase d-flex align-items-center gap-1"
              style={{ fontSize: '0.62rem', letterSpacing: '0.18em', color: '#E89A3C' }}
            >
              <Sparkles size={9} /> Artisanal Smash Craft
            </div>
          </div>
        </a>

        {/* Desktop Nav */}
        <nav className="d-none d-lg-flex align-items-center gap-4">
          {[
            ['#hero', 'Anatomy'],
            ['#menu', 'Signature Menu'],
            ['#build-stack', 'Stack Studio'],
          ].map(([href, label]) => (
            <a
              key={href}
              href={href}
              className="small fw-semibold text-decoration-none px-2 py-1"
              style={{ color: 'rgba(250, 248, 243, 0.78)', transition: 'color 150ms ease' }}
            >
              {label}
            </a>
          ))}
          <span
            className="d-inline-flex align-items-center gap-1.5 px-2.5 py-1 rounded-pill"
            style={{
              background: 'rgba(22, 163, 106, 0.14)',
              border: '1px solid rgba(22, 163, 106, 0.3)',
              color: '#4ADE80',
              fontSize: '0.72rem',
              fontWeight: 600,
            }}
          >
            <span className="rounded-circle pulse-live" style={{ width: 6, height: 6, background: '#22C55E' }} />
            Kitchen Open
          </span>
        </nav>

        {/* Actions */}
        <div className="d-none d-md-flex align-items-center gap-2">
          <Link
            to="/login"
            className="btn btn-sm rounded-pill px-3 py-2 d-inline-flex align-items-center gap-1.5 fw-semibold text-decoration-none"
            style={{
              border: '1px solid rgba(231, 201, 139, 0.28)',
              color: '#E7C98B',
              background: 'rgba(198, 161, 91, 0.08)',
            }}
          >
            <Lock size={13} /> ERP Portal
          </Link>
          <a
            href="#build-stack"
            className="btn btn-sm rounded-pill px-4 py-2 fw-bold text-uppercase text-decoration-none"
            style={{
              background: 'linear-gradient(135deg, #E89A3C 0%, #D94E28 100%)',
              color: '#0B0D12',
              letterSpacing: '0.06em',
              boxShadow: '0 6px 20px rgba(217, 78, 40, 0.3)',
            }}
          >
            Build &amp; Order
          </a>
        </div>

        {/* Mobile Toggle */}
        <button
          type="button"
          className="btn btn-sm d-md-none p-2 rounded-3"
          style={{ border: '1px solid rgba(255,255,255,0.16)', color: '#FAF8F3' }}
          onClick={() => setMobileOpen((o) => !o)}
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X size={19} /> : <Menu size={19} />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="d-md-none px-4 py-3 border-top" style={{ background: '#11141C', borderColor: 'rgba(255,255,255,0.08)' }}>
          <div className="d-flex flex-column gap-2">
            <a href="#hero" onClick={() => setMobileOpen(false)} className="py-1.5 small fw-semibold text-decoration-none text-light">Anatomy</a>
            <a href="#menu" onClick={() => setMobileOpen(false)} className="py-1.5 small fw-semibold text-decoration-none text-light">Signature Menu</a>
            <a href="#build-stack" onClick={() => setMobileOpen(false)} className="py-1.5 small fw-semibold text-decoration-none text-light">Stack Studio</a>
            <div className="d-flex gap-2 pt-2">
              <Link to="/login" className="btn btn-sm flex-grow-1 rounded-pill text-light border" style={{ borderColor: 'rgba(255,255,255,0.2)' }}>
                ERP Portal
              </Link>
              <a
                href="#build-stack"
                onClick={() => setMobileOpen(false)}
                className="btn btn-sm flex-grow-1 rounded-pill fw-bold"
                style={{ background: '#E89A3C', color: '#0B0D12' }}
              >
                Build Stack
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
