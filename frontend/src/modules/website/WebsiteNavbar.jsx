import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X, Lock, UtensilsCrossed, Calendar } from 'lucide-react';

const NAV_LINKS = [
  ['#hero', 'Home'],
  ['#story', 'Our Story'],
  ['#dishes', 'Menu'],
  ['#locations', 'Our Locations'],
  ['#chefs', 'Our Karigars'],
  ['#faqs', 'FAQs'],
  ['#contact', 'Contact Us'],
];

export default function WebsiteNavbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header
      className="sticky-top border-bottom"
      style={{
        background: 'rgba(255, 255, 255, 0.96)',
        backdropFilter: 'blur(14px)',
        WebkitBackdropFilter: 'blur(14px)',
        borderColor: '#E7E7E7',
        zIndex: 1050,
      }}
    >
      <div className="container-xl px-3 px-md-4 py-3 d-flex align-items-center justify-content-between gap-3">
        {/* Brand */}
        <a href="#hero" className="d-flex align-items-center gap-2 text-decoration-none">
          <div
            className="rounded-circle d-flex align-items-center justify-content-center shadow-sm"
            style={{
              width: 42,
              height: 42,
              background: '#046BD2',
              color: '#FFFFFF',
            }}
          >
            <UtensilsCrossed size={20} strokeWidth={2.2} />
          </div>
          <div>
            <div
              className="fw-bold lh-1"
              style={{
                fontFamily: "'Playfair Display', Georgia, serif",
                fontSize: '1.4rem',
                letterSpacing: '0.03em',
                color: '#111111',
              }}
            >
              KARIGARI
            </div>
            <div
              className="fw-semibold text-uppercase"
              style={{ fontSize: '0.62rem', letterSpacing: '0.2em', color: '#046BD2' }}
            >
              Ek Ehsaas • Aurelia
            </div>
          </div>
        </a>

        {/* Desktop Nav */}
        <nav className="d-none d-lg-flex align-items-center gap-3">
          {NAV_LINKS.map(([href, label]) => (
            <a
              key={href}
              href={href}
              className="small fw-semibold text-decoration-none px-2 py-1"
              style={{ color: '#1E293B', transition: 'color 150ms ease' }}
            >
              {label}
            </a>
          ))}
        </nav>

        {/* Actions */}
        <div className="d-none d-md-flex align-items-center gap-2">
          <Link
            to="/login"
            className="btn btn-sm rounded-pill px-3 py-2 fw-semibold text-decoration-none d-inline-flex align-items-center gap-1"
            style={{
              border: '1px solid #D1D5DB',
              color: '#1E293B',
              background: '#FFFFFF',
            }}
          >
            <Lock size={13} /> Staff ERP
          </Link>
          <a
            href="#contact"
            className="btn btn-sm rounded-pill px-4 py-2 fw-semibold text-decoration-none d-inline-flex align-items-center gap-1"
            style={{
              background: '#046BD2',
              color: '#FFFFFF',
              boxShadow: '0 6px 18px rgba(4, 107, 210, 0.25)',
            }}
          >
            <Calendar size={14} /> Reserve Table
          </a>
        </div>

        {/* Mobile Toggle */}
        <button
          type="button"
          className="btn btn-sm d-lg-none border"
          style={{ color: '#111111', borderColor: '#D1D5DB' }}
          onClick={() => setMobileOpen((o) => !o)}
          aria-label="Toggle navigation"
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="d-lg-none border-top px-3 py-3" style={{ background: '#FFFFFF', borderColor: '#E7E7E7' }}>
          <div className="d-flex flex-column gap-2">
            {NAV_LINKS.map(([href, label]) => (
              <a
                key={href}
                href={href}
                className="text-decoration-none py-2 px-2 fw-semibold small"
                style={{ color: '#1E293B' }}
                onClick={() => setMobileOpen(false)}
              >
                {label}
              </a>
            ))}
            <div className="d-flex gap-2 pt-2 border-top">
              <Link to="/login" className="btn btn-sm btn-outline-secondary rounded-pill flex-fill">
                Staff ERP
              </Link>
              <a
                href="#contact"
                className="btn btn-sm rounded-pill flex-fill text-white"
                style={{ background: '#046BD2' }}
                onClick={() => setMobileOpen(false)}
              >
                Reserve Table
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
