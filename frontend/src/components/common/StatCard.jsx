import { TrendingUp, TrendingDown } from 'lucide-react';

export default function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  trendLabel,
  accentColor = 'var(--panel-accent)',
  loading = false,
}) {
  if (loading) {
    return (
      <div className="erp-card p-3 h-100">
        <div className="erp-skeleton mb-2" style={{ height: 14, width: '55%' }} />
        <div className="erp-skeleton mb-2" style={{ height: 28, width: '70%' }} />
        <div className="erp-skeleton" style={{ height: 12, width: '40%' }} />
      </div>
    );
  }

  return (
    <div className="erp-card erp-card-hover p-3 h-100 d-flex flex-column justify-content-between">
      <div className="d-flex align-items-start justify-content-between gap-2">
        <div>
          <div className="small fw-medium" style={{ color: 'var(--text-secondary)' }}>
            {title}
          </div>
          <div className="fs-4 fw-bold font-display mt-1" style={{ color: 'var(--text-primary)' }}>
            {value}
          </div>
        </div>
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
            <Icon size={20} />
          </div>
        )}
      </div>
      {(subtitle || trend !== undefined) && (
        <div className="d-flex align-items-center gap-2 mt-2 pt-2 border-top" style={{ borderColor: 'var(--border-subtle)' }}>
          {trend !== undefined && (
            <span
              className={`small fw-semibold d-inline-flex align-items-center gap-1 ${
                trend >= 0 ? 'text-success' : 'text-danger'
              }`}
            >
              {trend >= 0 ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
              {Math.abs(trend)}%
            </span>
          )}
          <span className="small" style={{ color: 'var(--text-muted)' }}>
            {trendLabel || subtitle}
          </span>
        </div>
      )}
    </div>
  );
}
