import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function PageHeader({ title, subtitle, breadcrumbs = [], actions }) {
  return (
    <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
      <div>
        {breadcrumbs.length > 0 && (
          <nav className="d-flex align-items-center gap-1 small mb-1" style={{ color: 'var(--text-muted)' }}>
            {breadcrumbs.map((b, i) => (
              <span key={i} className="d-inline-flex align-items-center gap-1">
                {i > 0 && <ChevronRight size={13} />}
                {b.to ? (
                  <Link to={b.to} className="text-decoration-none" style={{ color: 'var(--text-muted)' }}>
                    {b.label}
                  </Link>
                ) : (
                  <span style={{ color: 'var(--panel-accent)' }}>{b.label}</span>
                )}
              </span>
            ))}
          </nav>
        )}
        <h1 className="h4 fw-bold mb-0 font-display">{title}</h1>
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
