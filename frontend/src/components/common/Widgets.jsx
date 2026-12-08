import { AlertTriangle, CheckCircle2, Clock } from 'lucide-react';
import StatusBadge from './StatusBadge';

/**
 * ProgressWidget — Displays labeled progress indicators against targets.
 */
export function ProgressWidget({ title, subtitle, icon: Icon, items = [], loading = false }) {
  return (
    <div className="erp-card p-3 p-md-4 h-100 d-flex flex-column">
      <div className="d-flex align-items-center justify-content-between mb-3">
        <div>
          <h6 className="fw-bold font-display mb-0">{title}</h6>
          {subtitle && <div className="small" style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>{subtitle}</div>}
        </div>
        {Icon && (
          <div className="rounded-3 d-flex align-items-center justify-content-center" style={{ width: 34, height: 34, background: 'var(--panel-accent-soft)', color: 'var(--panel-accent)' }}>
            <Icon size={17} />
          </div>
        )}
      </div>

      {loading ? (
        <div className="d-flex flex-column gap-3">
          {[1, 2, 3].map((i) => <div key={i} className="erp-skeleton" style={{ height: 28 }} />)}
        </div>
      ) : items.length === 0 ? (
        <div className="small text-muted py-3 text-center">No progress metrics available.</div>
      ) : (
        <div className="d-flex flex-column gap-3 flex-grow-1 justify-content-center">
          {items.map((item, idx) => {
            const pct = item.max > 0 ? Math.min(100, Math.round((item.value / item.max) * 100)) : 0;
            return (
              <div key={idx}>
                <div className="d-flex justify-content-between align-items-center small mb-1">
                  <span className="fw-medium">{item.label}</span>
                  <span className="font-mono fw-semibold" style={{ color: item.color || 'var(--panel-accent)' }}>
                    {item.displayValue ?? `${item.value} / ${item.max}`}
                  </span>
                </div>
                <div className="progress" style={{ height: 7, backgroundColor: 'var(--border-subtle)', borderRadius: 999 }}>
                  <div
                    className="progress-bar"
                    style={{
                      width: `${pct}%`,
                      backgroundColor: item.color || 'var(--panel-accent)',
                      borderRadius: 999,
                      transition: 'width 500ms ease',
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/**
 * StatusOverviewWidget — Compact status distribution grid.
 */
export function StatusOverviewWidget({ title, subtitle, items = [], loading = false }) {
  return (
    <div className="erp-card p-3 p-md-4 h-100">
      <div className="mb-3">
        <h6 className="fw-bold font-display mb-0">{title}</h6>
        {subtitle && <div className="small" style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>{subtitle}</div>}
      </div>
      {loading ? (
        <div className="row g-2">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="col-6"><div className="erp-skeleton" style={{ height: 56 }} /></div>
          ))}
        </div>
      ) : (
        <div className="row g-2">
          {items.map((it, idx) => (
            <div key={idx} className="col-6">
              <div
                className="p-2.5 rounded-3 border h-100 d-flex flex-column justify-content-between"
                style={{ backgroundColor: 'var(--bg-surface-alt)', borderColor: 'var(--border-subtle)' }}
              >
                <div className="d-flex align-items-center justify-content-between">
                  <StatusBadge status={it.status || it.label} label={it.label} />
                </div>
                <div className="fs-5 fw-bold font-display mt-2">{it.count ?? 0}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * ActivityTimelineWidget — Vertical timeline for recent activities or orders.
 */
export function ActivityTimelineWidget({ title, subtitle, items = [], emptyText = 'No recent activity.', loading = false }) {
  return (
    <div className="erp-card p-3 p-md-4 h-100 d-flex flex-column">
      <div className="mb-3">
        <h6 className="fw-bold font-display mb-0">{title}</h6>
        {subtitle && <div className="small" style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>{subtitle}</div>}
      </div>

      {loading ? (
        <div className="d-flex flex-column gap-2">
          {[1, 2, 3, 4].map((i) => <div key={i} className="erp-skeleton" style={{ height: 38 }} />)}
        </div>
      ) : items.length === 0 ? (
        <div className="small text-muted py-4 text-center">{emptyText}</div>
      ) : (
        <div className="d-flex flex-column gap-3">
          {items.map((it, idx) => (
            <div key={it.id || idx} className="d-flex gap-3 position-relative">
              <div className="d-flex flex-column align-items-center">
                <div
                  className="rounded-circle flex-shrink-0 mt-1"
                  style={{
                    width: 10,
                    height: 10,
                    backgroundColor: it.color || 'var(--panel-accent)',
                    boxShadow: '0 0 0 3px var(--panel-accent-soft)',
                  }}
                />
                {idx < items.length - 1 && (
                  <div style={{ width: 1, flex: 1, backgroundColor: 'var(--border-color)', marginTop: 4 }} />
                )}
              </div>
              <div className="flex-grow-1 pb-2 min-w-0">
                <div className="d-flex justify-content-between align-items-start gap-2">
                  <div className="small fw-semibold text-truncate">{it.title}</div>
                  {it.badge && <div>{it.badge}</div>}
                </div>
                {it.description && (
                  <div className="small text-truncate" style={{ color: 'var(--text-secondary)', fontSize: '0.78rem' }}>
                    {it.description}
                  </div>
                )}
                {it.time && (
                  <div className="d-flex align-items-center gap-1 mt-0.5" style={{ color: 'var(--text-muted)', fontSize: '0.72rem' }}>
                    <Clock size={11} /> {it.time}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * AlertWidget — Highlighted operational alerts (e.g. Low Stock).
 */
export function AlertWidget({
  title,
  subtitle,
  items = [],
  emptyMessage = 'All levels are healthy.',
  action,
  loading = false,
}) {
  return (
    <div className="erp-card p-3 p-md-4 h-100 d-flex flex-column">
      <div className="d-flex align-items-center justify-content-between mb-3">
        <div className="d-flex align-items-center gap-2">
          <div
            className="rounded-3 d-flex align-items-center justify-content-center"
            style={{ width: 34, height: 34, background: 'rgba(220, 69, 69, 0.12)', color: '#DC4545' }}
          >
            <AlertTriangle size={17} />
          </div>
          <div>
            <h6 className="fw-bold font-display mb-0">{title}</h6>
            {subtitle && <div className="small" style={{ color: 'var(--text-muted)', fontSize: '0.76rem' }}>{subtitle}</div>}
          </div>
        </div>
        {action}
      </div>

      {loading ? (
        <div className="d-flex flex-column gap-2">
          {[1, 2, 3].map((i) => <div key={i} className="erp-skeleton" style={{ height: 42 }} />)}
        </div>
      ) : items.length === 0 ? (
        <div className="flex-grow-1 d-flex flex-column align-items-center justify-content-center py-4 text-center">
          <CheckCircle2 size={28} className="text-success mb-2" />
          <div className="small fw-medium">{emptyMessage}</div>
        </div>
      ) : (
        <div className="d-flex flex-column gap-2 overflow-auto" style={{ maxHeight: 280 }}>
          {items.map((item, idx) => (
            <div
              key={item.id || idx}
              className="d-flex justify-content-between align-items-center p-2.5 rounded-3 border"
              style={{ backgroundColor: 'var(--bg-surface-alt)', borderColor: 'var(--border-subtle)' }}
            >
              <div className="min-w-0 me-2">
                <div className="small fw-semibold text-truncate">{item.title}</div>
                {item.subtitle && (
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.74rem' }}>{item.subtitle}</div>
                )}
              </div>
              {item.badge}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * ComparisonWidget — Side-by-side comparison of two metrics (e.g., Revenue vs Expenses).
 */
export function ComparisonWidget({ title, leftLabel, leftValue, rightLabel, rightValue, leftColor = '#16A36A', rightColor = '#DC4545', footer }) {
  return (
    <div className="erp-card p-3 p-md-4 h-100 d-flex flex-column justify-content-between">
      <div className="small fw-semibold mb-3" style={{ color: 'var(--text-secondary)' }}>{title}</div>
      <div className="row g-3 align-items-center">
        <div className="col-6 border-end" style={{ borderColor: 'var(--border-subtle)' }}>
          <div className="small" style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>{leftLabel}</div>
          <div className="fs-5 fw-bold font-display mt-1" style={{ color: leftColor }}>{leftValue}</div>
        </div>
        <div className="col-6 ps-3">
          <div className="small" style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>{rightLabel}</div>
          <div className="fs-5 fw-bold font-display mt-1" style={{ color: rightColor }}>{rightValue}</div>
        </div>
      </div>
      {footer && (
        <div className="mt-3 pt-2 border-top small" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}>
          {footer}
        </div>
      )}
    </div>
  );
}

/**
 * RankedListWidget — Displays top performers (items, categories, staff) with rank badges & relative bars.
 */
export function RankedListWidget({ title, subtitle, icon: Icon, items = [], loading = false, emptyText = 'No ranked data available.' }) {
  const maxVal = items.reduce((m, i) => Math.max(m, Number(i.numericValue || 0)), 1);

  return (
    <div className="erp-card p-3 p-md-4 h-100 d-flex flex-column">
      <div className="d-flex align-items-start justify-content-between gap-2 mb-3">
        <div>
          <h6 className="fw-bold font-display mb-0">{title}</h6>
          {subtitle && <div className="small" style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>{subtitle}</div>}
        </div>
        {Icon && (
          <div className="rounded-3 d-flex align-items-center justify-content-center flex-shrink-0" style={{ width: 34, height: 34, background: 'var(--panel-accent-soft)', color: 'var(--panel-accent)' }}>
            <Icon size={17} />
          </div>
        )}
      </div>

      {loading ? (
        <div className="d-flex flex-column gap-2.5">
          {[1, 2, 3, 4].map((i) => <div key={i} className="erp-skeleton" style={{ height: 34 }} />)}
        </div>
      ) : items.length === 0 ? (
        <div className="small text-muted py-4 text-center">{emptyText}</div>
      ) : (
        <div className="d-flex flex-column gap-2.5">
          {items.map((item, idx) => {
            const pct = Math.max(8, Math.round((Number(item.numericValue || 0) / maxVal) * 100));
            return (
              <div key={item.id || idx} className="d-flex align-items-center gap-2.5">
                <div
                  className="rounded-2 d-flex align-items-center justify-content-center fw-bold font-mono flex-shrink-0"
                  style={{
                    width: 26,
                    height: 26,
                    fontSize: '0.74rem',
                    background: idx === 0 ? 'var(--panel-accent)' : 'var(--bg-surface-alt)',
                    color: idx === 0 ? 'var(--panel-accent-text)' : 'var(--text-secondary)',
                    border: idx === 0 ? 'none' : '1px solid var(--border-color)',
                  }}
                >
                  {idx + 1}
                </div>
                <div className="min-w-0 flex-grow-1">
                  <div className="d-flex justify-content-between align-items-center gap-2 mb-1">
                    <span className="small fw-semibold text-truncate">{item.label}</span>
                    <span className="small fw-bold font-mono flex-shrink-0" style={{ color: 'var(--panel-accent)' }}>
                      {item.displayValue}
                    </span>
                  </div>
                  <div className="progress" style={{ height: 4, backgroundColor: 'var(--border-subtle)', borderRadius: 999 }}>
                    <div
                      className="progress-bar"
                      style={{ width: `${pct}%`, backgroundColor: 'var(--panel-accent)', borderRadius: 999 }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
