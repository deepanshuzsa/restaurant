import { Link } from 'react-router-dom';
import { Flame, Globe, MapPin, Clock, Share2 } from 'lucide-react';

export default function WebsiteFooter() {
  return (
    <footer className="py-5 border-top" style={{ background: '#08090C', borderColor: 'rgba(255,255,255,0.08)', color: '#FAF8F3' }}>
      <div className="container-xl px-3 px-md-4">
        <div className="row g-4 align-items-start">
          <div className="col-md-4">
            <div className="d-flex align-items-center gap-2 mb-2">
              <Flame size={20} style={{ color: '#E89A3C' }} />
              <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '1.5rem', letterSpacing: '0.06em' }}>
                BURGER LAYERS
              </span>
            </div>
            <p className="small mb-0" style={{ color: 'rgba(250,248,243,0.6)', maxWidth: 300, lineHeight: 1.6 }}>
              Single-branch artisanal smash burger kitchen. Dry-aged beef, Hokkaido brioche, and house-fermented glazes.
            </p>
          </div>

          <div className="col-md-4 small" style={{ color: 'rgba(250,248,243,0.72)' }}>
            <div className="d-flex align-items-center gap-2 fw-bold mb-2" style={{ color: '#E89A3C' }}>
              <Clock size={14} /> STORE HOURS
            </div>
            <div>Mon – Thu: 11:30 AM – 11:30 PM</div>
            <div>Fri – Sun: 11:30 AM – 01:00 AM</div>
            <div className="d-flex align-items-center gap-2 mt-2" style={{ color: 'rgba(250,248,243,0.85)' }}>
              <MapPin size={14} style={{ color: '#D94E28' }} /> 42 Heritage Courtyard, Bandra West, Mumbai
            </div>
          </div>

          <div className="col-md-4 d-flex flex-column align-items-md-end justify-content-between">
            <div className="d-flex align-items-center gap-2">
              <a
                href="#hero"
                aria-label="Website"
                className="icon-btn rounded-circle"
                style={{ background: 'rgba(255,255,255,0.05)', borderColor: 'rgba(255,255,255,0.15)', color: '#FAF8F3' }}
              >
                <Globe size={15} />
              </a>
              <a
                href="#hero"
                aria-label="Share"
                className="icon-btn rounded-circle"
                style={{ background: 'rgba(255,255,255,0.05)', borderColor: 'rgba(255,255,255,0.15)', color: '#FAF8F3' }}
              >
                <Share2 size={15} />
              </a>
              <Link
                to="/login"
                className="btn btn-sm rounded-pill px-3 py-2 fw-semibold text-decoration-none"
                style={{ border: '1px solid rgba(232, 154, 60, 0.35)', color: '#E7C98B', background: 'rgba(198,161,91,0.08)' }}
              >
                Staff ERP Login →
              </Link>
            </div>
            <div className="small mt-4" style={{ color: 'rgba(250,248,243,0.4)', fontSize: '0.74rem' }}>
              © 2026 BURGER LAYERS. All rights reserved.
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
