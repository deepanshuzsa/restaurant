import { Link } from 'react-router-dom';
import { UtensilsCrossed, MapPin, Clock, Phone, Mail } from 'lucide-react';

export default function WebsiteFooter() {
  return (
    <footer className="pt-5 pb-4" style={{ background: '#111111', color: '#FFFFFF' }}>
      <div className="container-xl px-3 px-md-4">
        <div className="row g-4 pb-4 border-bottom" style={{ borderColor: 'rgba(255,255,255,0.12)' }}>
          <div className="col-lg-4">
            <div className="d-flex align-items-center gap-2 mb-3">
              <div
                className="rounded-circle d-flex align-items-center justify-content-center"
                style={{ width: 38, height: 38, background: '#046BD2', color: '#FFFFFF' }}
              >
                <UtensilsCrossed size={18} />
              </div>
              <div>
                <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: '1.35rem', fontWeight: 700 }}>
                  KARIGARI
                </div>
                <div className="small text-uppercase" style={{ fontSize: '0.62rem', letterSpacing: '0.2em', color: '#FFF0DA' }}>
                  Ek Ehsaas • Aurelia
                </div>
              </div>
            </div>
            <p className="small mb-0" style={{ color: '#9CA3AF', maxWidth: 330, lineHeight: 1.7 }}>
              Celebrating the artistry behind Indian cuisine — blending heirloom recipes, storytelling dishes, and warm contemporary hospitality.
            </p>
          </div>

          <div className="col-6 col-lg-2">
            <div className="fw-bold small text-uppercase mb-3" style={{ color: '#FFF0DA', letterSpacing: '0.1em' }}>
              Explore
            </div>
            <ul className="list-unstyled small d-flex flex-column gap-2 mb-0">
              <li><a href="#hero" className="text-decoration-none" style={{ color: '#D1D5DB' }}>Home</a></li>
              <li><a href="#story" className="text-decoration-none" style={{ color: '#D1D5DB' }}>Our Story</a></li>
              <li><a href="#dishes" className="text-decoration-none" style={{ color: '#D1D5DB' }}>Storytelling Menu</a></li>
              <li><a href="#locations" className="text-decoration-none" style={{ color: '#D1D5DB' }}>Our Locations</a></li>
              <li><a href="#faqs" className="text-decoration-none" style={{ color: '#D1D5DB' }}>FAQs</a></li>
            </ul>
          </div>

          <div className="col-6 col-lg-3">
            <div className="fw-bold small text-uppercase mb-3" style={{ color: '#FFF0DA', letterSpacing: '0.1em' }}>
              ERP Panels
            </div>
            <ul className="list-unstyled small d-flex flex-column gap-2 mb-0">
              <li><Link to="/login" className="text-decoration-none" style={{ color: '#D1D5DB' }}>Staff Login</Link></li>
              <li><Link to="/admin/dashboard" className="text-decoration-none" style={{ color: '#D1D5DB' }}>Super Admin</Link></li>
              <li><Link to="/manager/dashboard" className="text-decoration-none" style={{ color: '#D1D5DB' }}>Restaurant Manager</Link></li>
              <li><Link to="/pos/terminal" className="text-decoration-none" style={{ color: '#D1D5DB' }}>POS Terminal</Link></li>
              <li><Link to="/kitchen/display" className="text-decoration-none" style={{ color: '#D1D5DB' }}>Kitchen Display</Link></li>
            </ul>
          </div>

          <div className="col-lg-3 small" style={{ color: '#D1D5DB' }}>
            <div className="fw-bold small text-uppercase mb-3" style={{ color: '#FFF0DA', letterSpacing: '0.1em' }}>
              Connect
            </div>
            <div className="d-flex align-items-start gap-2 mb-2">
              <Clock size={14} className="mt-1 flex-shrink-0" style={{ color: '#046BD2' }} />
              <span>Daily: 12:00 PM – 11:30 PM</span>
            </div>
            <div className="d-flex align-items-start gap-2 mb-2">
              <MapPin size={14} className="mt-1 flex-shrink-0" style={{ color: '#046BD2' }} />
              <span>Sector 51, Noida • Connaught Place, New Delhi</span>
            </div>
            <div className="d-flex align-items-center gap-2 mb-2">
              <Phone size={14} style={{ color: '#046BD2' }} />
              <span>+91 98100 45210</span>
            </div>
            <div className="d-flex align-items-center gap-2">
              <Mail size={14} style={{ color: '#046BD2' }} />
              <span>reservations@aureliakarigari.com</span>
            </div>
          </div>
        </div>

        <div className="pt-3 d-flex flex-wrap justify-content-between align-items-center gap-2 small" style={{ color: '#9CA3AF' }}>
          <span>© 2026 Karigari • Aurelia Fine Dining. All rights reserved.</span>
          <span>Crafted with Culinary Artistry</span>
        </div>
      </div>
    </footer>
  );
}
