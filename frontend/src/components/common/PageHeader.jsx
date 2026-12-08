import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function PageHeader({ title, subtitle, breadcrumbs = [], actions, badge }) {
  return (
    <div className="d-flex flex-wrap align-items-end justify-content-between gap-3 mb-4 pb-1">
      <div>
        {breadcrumbs.length > 0 && (
          <nav className="d-flex align-items-center gap-1 small mb-1.5" style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>
            {breadcrumbs.map((b, i) => (
              <span key={i} className="d-inline-flex align-items-center gap-1">
                {i > 0 && <ChevronRight size={12} />}
                {b.to ? (
                  <Link to={b.to} className="text-decoration-none" style={{ color: 'var(--text-muted)' }}>
                    {b.label}
                  </Link>
                ) : (
                  <span className="fw-semibold" style={{ color: 'var(--panel-accent)' }}>{b.label}</span>
                )}
              </span>
            ))}
          </nav>
        )}
        <div className="d-flex align-items-center gap-2 flex-wrap">
          <h1 className="h3 fw-bold mb-0 font-display">{title}</h1>
          {badge}
        </div>
        {subtitle && (
          <p className="small mb-0 mt-1" style={{ color: 'var(--text-secondary)' }}>
            {subtitle}
          </p>
        )}
      </div>
      {actions && <div className="d-flex align-items-center gap-2 flex-wrap">{actions}</div>}
    </div>
  );
}
