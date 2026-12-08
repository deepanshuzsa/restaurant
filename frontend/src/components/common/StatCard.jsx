import { TrendingUp, TrendingDown } from 'lucide-react';

export default function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  trendLabel,
  accentColor = 'var(--panel-accent)',
  variant = 'default', // 'default' | 'gradient' | 'revenue' | 'compact' | 'featured'
  loading = false,
  badge,
  progress,
}) {
  if (loading) {
    return (
      <div className="erp-card p-3 p-md-4 h-100">
        <div className="erp-skeleton mb-2" style={{ height: 13, width: '55%' }} />
        <div className="erp-skeleton mb-3" style={{ height: 30, width: '72%' }} />
        <div className="erp-skeleton" style={{ height: 11, width: '42%' }} />
      </div>
    );
  }

  if (variant === 'gradient') {
    return (
      <div
        className="erp-card erp-card-hover p-3 p-md-4 h-100 d-flex flex-column justify-content-between text-white position-relative overflow-hidden border-0"
        style={{
          background: 'var(--panel-gradient)',
          boxShadow: 'var(--shadow-md)',
        }}
      >
        <div
          className="position-absolute rounded-circle"
          style={{
            width: 120,
            height: 120,
            right: -28,
            top: -28,
            background: 'rgba(255, 255, 255, 0.1)',
            pointerEvents: 'none',
          }}
        />
        <div className="d-flex align-items-start justify-content-between gap-2 position-relative">
          <div>
            <div className="small fw-semibold text-uppercase" style={{ opacity: 0.8, fontSize: '0.72rem', letterSpacing: '0.06em' }}>
              {title}
            </div>
            <div className="fs-3 fw-bold font-display mt-1">{value}</div>
          </div>
          {Icon && (
            <div
              className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0"
              style={{
                width: 44,
                height: 44,
                backgroundColor: 'rgba(255, 255, 255, 0.16)',
                backdropFilter: 'blur(6px)',
              }}
            >
              <Icon size={21} />
            </div>
          )}
        </div>
        {(subtitle || trend !== undefined) && (
          <div className="d-flex align-items-center justify-content-between gap-2 mt-3 pt-2 border-top position-relative" style={{ borderColor: 'rgba(255,255,255,0.16)' }}>
            <span className="small" style={{ opacity: 0.85 }}>{trendLabel || subtitle}</span>
            {trend !== undefined && (
              <span className="small fw-semibold d-inline-flex align-items-center gap-1 px-2 py-0.5 rounded-pill" style={{ background: 'rgba(255,255,255,0.18)' }}>
                {trend >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                {Math.abs(trend)}%
              </span>
            )}
          </div>
        )}
      </div>
    );
  }

  if (variant === 'compact') {
    return (
      <div className="erp-card erp-card-hover p-3 h-100 d-flex align-items-center gap-3">
        {Icon && (
          <div
            className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0"
            style={{
              width: 42,
              height: 42,
              backgroundColor: 'var(--panel-accent-soft)',
              color: accentColor,
            }}
          >
            <Icon size={19} />
          </div>
        )}
        <div className="min-w-0 flex-grow-1">
          <div className="small fw-medium text-truncate" style={{ color: 'var(--text-secondary)', fontSize: '0.78rem' }}>
            {title}
          </div>
          <div className="fs-5 fw-bold font-display text-truncate" style={{ color: 'var(--text-primary)' }}>
            {value}
          </div>
          {subtitle && (
            <div className="text-truncate" style={{ color: 'var(--text-muted)', fontSize: '0.72rem' }}>
              {subtitle}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      className="erp-card erp-card-hover p-3 p-md-4 h-100 d-flex flex-column justify-content-between position-relative overflow-hidden"
      style={
        variant === 'featured'
          ? { borderTop: `3px solid ${accentColor}` }
          : undefined
      }
    >
      <div className="d-flex align-items-start justify-content-between gap-2">
        <div className="min-w-0">
          <div className="d-flex align-items-center gap-2">
            <span className="small fw-semibold" style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>
              {title}
            </span>
            {badge}
          </div>
          <div className="fs-3 fw-bold font-display mt-1 text-truncate" style={{ color: 'var(--text-primary)' }}>
            {value}
          </div>
        </div>
        {Icon && (
          <div
            className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0"
            style={{
              width: 44,
              height: 44,
              backgroundColor: 'var(--panel-accent-soft)',
              color: accentColor,
            }}
          >
            <Icon size={20} />
          </div>
        )}
      </div>

      {typeof progress === 'number' && (
        <div className="mt-3">
          <div className="progress" style={{ height: 6, backgroundColor: 'var(--border-subtle)', borderRadius: 999 }}>
            <div
              className="progress-bar"
              style={{
                width: `${Math.min(100, Math.max(0, progress))}%`,
                backgroundColor: accentColor,
                borderRadius: 999,
              }}
            />
          </div>
        </div>
      )}

      {(subtitle || trend !== undefined) && (
        <div className="d-flex align-items-center justify-content-between gap-2 mt-3 pt-2 border-top" style={{ borderColor: 'var(--border-subtle)' }}>
          <span className="small text-truncate" style={{ color: 'var(--text-muted)', fontSize: '0.76rem' }}>
            {trendLabel || subtitle}
          </span>
          {trend !== undefined && (
            <span
              className={`small fw-semibold d-inline-flex align-items-center gap-1 px-2 py-0.5 rounded-pill ${
                trend >= 0 ? 'badge-success' : 'badge-danger'
              }`}
              style={{ fontSize: '0.72rem' }}
            >
              {trend >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
              {Math.abs(trend)}%
            </span>
          )}
        </div>
      )}
    </div>
  );
}
