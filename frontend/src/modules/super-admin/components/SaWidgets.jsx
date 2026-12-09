import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpDown,
  ArrowUpRight,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Inbox,
  Search,
  X,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { filterRowsByDate } from '../../../utils/tableDateFilter';

/* ==========================================================================
   ANIMATED COUNTER
   ========================================================================== */
export function AnimatedNumber({ value, prefix = '', suffix = '', decimals = 0, duration = 700 }) {
  const numericTarget = Number(value) || 0;
  const [display, setDisplay] = useState(0);
  const rafRef = useRef(null);

  useEffect(() => {
    const startVal = 0;
    const startTime = performance.now();
    const tick = (now) => {
      const elapsed = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - elapsed, 3);
      setDisplay(startVal + (numericTarget - startVal) * eased);
      if (elapsed < 1) {
        rafRef.current = requestAnimationFrame(tick);
      }
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [numericTarget, duration]);

  const formatted = display.toLocaleString('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

  return (
    <span>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}

/* ==========================================================================
   MINI SPARKLINE SVG
   ========================================================================== */
export function SparklineSvg({ data = [], stroke = '#35C6E8', height = 38 }) {
  const uid = useId();
  if (!data || data.length < 2) return null;

  const w = 120;
  const h = height;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;

  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1)) * (w - 8) + 4;
    const y = h - 6 - ((v - min) / range) * (h - 14);
    return [x, y];
  });

  const linePath = pts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
  const areaPath = `${linePath} L ${pts[pts.length - 1][0].toFixed(1)} ${h} L ${pts[0][0].toFixed(1)} ${h} Z`;
  const last = pts[pts.length - 1];

  return (
    <svg viewBox={`0 0 ${w} ${h}`} style={{ width: '100%', height, overflow: 'visible' }}>
      <defs>
        <linearGradient id={uid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={stroke} stopOpacity="0.38" />
          <stop offset="100%" stopColor={stroke} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={areaPath} fill={`url(#${uid})`} />
      <path d={linePath} fill="none" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={last[0]} cy={last[1]} r="3.4" fill={stroke} stroke="#FFFFFF" strokeWidth="1.4" />
    </svg>
  );
}

/* ==========================================================================
   3D INTERACTIVE STAT CARD
   ========================================================================== */
export function Sa3DStatCard({
  title,
  value,
  numericValue,
  prefix = '',
  suffix = '',
  decimals = 0,
  subtitle,
  icon: Icon,
  theme = 'indigo',
  trend,
  trendLabel,
  sparkline,
  sparklineColor = '#35C6E8',
  loading = false,
}) {
  const cardRef = useRef(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, mx: 50, my: 20, hovered: false });
  const reduce = useReducedMotion();

  if (loading) {
    return <div className="sa-skeleton" style={{ height: 164, borderRadius: 22 }} />;
  }

  const variantClass = {
    indigo: 'sa-3d-indigo',
    emerald: 'sa-3d-emerald',
    royal: 'sa-3d-royal',
    gold: 'sa-3d-gold',
    coral: 'sa-3d-coral',
    glass: 'sa-3d-glass-light',
  }[theme] || 'sa-3d-indigo';

  const isLightGlass = theme === 'glass';

  const handleMouseMove = (e) => {
    if (reduce || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 7.5,
      ry: (px - 0.5) * 7.5,
      mx: px * 100,
      my: py * 100,
      hovered: true,
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0, mx: 50, my: 20, hovered: false });
  };

  const trendUp = trend === undefined ? null : Number(trend) >= 0;

  return (
    <div className="sa-3d-perspective h-100">
      <div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className={`sa-3d-card ${variantClass} h-100 d-flex flex-column justify-content-between`}
        style={{
          '--mouse-x': `${tilt.mx}%`,
          '--mouse-y': `${tilt.my}%`,
          transform: tilt.hovered
            ? `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateY(-4px) scale(1.01)`
            : 'rotateX(0deg) rotateY(0deg) translateY(0px) scale(1)',
        }}
      >
        {/* Floating decorative 3D orbs */}
        <div
          className="sa-3d-orb"
          style={{
            width: 130,
            height: 130,
            top: -45,
            right: -35,
            background: isLightGlass ? 'rgba(115, 87, 246, 0.12)' : 'rgba(255, 255, 255, 0.1)',
          }}
        />
        <div
          className="sa-3d-orb"
          style={{
            width: 80,
            height: 80,
            bottom: -25,
            left: -20,
            background: isLightGlass ? 'rgba(53, 198, 232, 0.1)' : 'rgba(255, 255, 255, 0.06)',
          }}
        />

        <div className="sa-3d-content">
          <div className="d-flex align-items-start justify-content-between gap-2 mb-3">
            <div>
              <div
                className="text-uppercase fw-bold"
                style={{
                  fontSize: '0.7rem',
                  letterSpacing: '0.08em',
                  color: isLightGlass ? 'var(--sa-text-muted)' : 'rgba(255,255,255,0.74)',
                }}
              >
                {title}
              </div>
              <div
                className="fw-bold font-display mt-1"
                style={{
                  fontSize: '1.68rem',
                  lineHeight: 1.15,
                  letterSpacing: '-0.025em',
                }}
              >
                {numericValue !== undefined ? (
                  <AnimatedNumber value={numericValue} prefix={prefix} suffix={suffix} decimals={decimals} />
                ) : (
                  value
                )}
              </div>
            </div>

            {Icon && (
              <div
                className="d-flex align-items-center justify-content-center flex-shrink-0"
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 14,
                  background: isLightGlass ? 'rgba(115, 87, 246, 0.14)' : 'rgba(255, 255, 255, 0.16)',
                  backdropFilter: 'blur(8px)',
                  border: isLightGlass ? '1px solid rgba(115, 87, 246, 0.22)' : '1px solid rgba(255, 255, 255, 0.22)',
                  color: isLightGlass ? 'var(--sa-violet)' : '#FFFFFF',
                }}
              >
                <Icon size={20} />
              </div>
            )}
          </div>

          <div className="d-flex align-items-end justify-content-between gap-2 mt-2">
            <div>
              {trend !== undefined && (
                <span
                  className="d-inline-flex align-items-center gap-1 px-2 py-0.5 rounded-pill fw-semibold me-2"
                  style={{
                    fontSize: '0.72rem',
                    background: trendUp
                      ? isLightGlass ? 'rgba(34, 197, 139, 0.14)' : 'rgba(34, 197, 139, 0.24)'
                      : isLightGlass ? 'rgba(255, 120, 107, 0.14)' : 'rgba(255, 120, 107, 0.24)',
                    color: trendUp
                      ? isLightGlass ? '#16A36A' : '#6EE7B7'
                      : isLightGlass ? '#DC2626' : '#FCA5A5',
                  }}
                >
                  {trendUp ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                  {Math.abs(Number(trend)).toFixed(1)}%
                </span>
              )}
              {(subtitle || trendLabel) && (
                <div
                  className="small mt-1"
                  style={{
                    fontSize: '0.76rem',
                    color: isLightGlass ? 'var(--sa-text-muted)' : 'rgba(255, 255, 255, 0.72)',
                  }}
                >
                  {trendLabel || subtitle}
                </div>
              )}
            </div>

            {sparkline && sparkline.length > 1 && (
              <div style={{ width: 96, flexShrink: 0 }}>
                <SparklineSvg data={sparkline} stroke={sparklineColor} height={36} />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   FLOATING COMPACT METRIC CARD
   ========================================================================== */
export function SaFloatingMetricCard({
  title,
  value,
  subtitle,
  icon: Icon,
  accent = '#7357F6',
  loading = false,
}) {
  if (loading) {
    return <div className="sa-skeleton" style={{ height: 108, borderRadius: 18 }} />;
  }

  return (
    <div className="sa-float-card h-100 d-flex flex-column justify-content-between">
      <div className="d-flex align-items-center justify-content-between gap-2 mb-2">
        <span
          className="text-uppercase fw-bold"
          style={{ fontSize: '0.67rem', letterSpacing: '0.07em', color: 'var(--sa-text-muted)' }}
        >
          {title}
        </span>
        {Icon && (
          <div
            className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0"
            style={{
              width: 32,
              height: 32,
              background: `${accent}1F`,
              color: accent,
            }}
          >
            <Icon size={16} />
          </div>
        )}
      </div>
      <div>
        <div className="fw-bold font-display" style={{ fontSize: '1.42rem', lineHeight: 1.15 }}>
          {typeof value === 'number' ? <AnimatedNumber value={value} /> : value}
        </div>
        {subtitle && (
          <div className="small mt-1" style={{ fontSize: '0.74rem', color: 'var(--sa-text-muted)' }}>
            {subtitle}
          </div>
        )}
      </div>
    </div>
  );
}

/* ==========================================================================
   CIRCULAR PROGRESS GAUGE
   ========================================================================== */
export function SaCircularProgress({ percentage = 0, size = 84, strokeWidth = 8, color = '#7357F6', label }) {
  const clamped = Math.max(0, Math.min(100, Number(percentage) || 0));
  const r = (size - strokeWidth) / 2;
  const c = 2 * Math.PI * r;
  const offset = c - (clamped / 100) * c;

  return (
    <div className="position-relative d-inline-flex align-items-center justify-content-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="var(--sa-border)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeDasharray={c}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 700ms cubic-bezier(0.22, 1, 0.36, 1)' }}
        />
      </svg>
      <div className="position-absolute text-center">
        <div className="fw-bold font-display" style={{ fontSize: '0.95rem', lineHeight: 1 }}>
          {Math.round(clamped)}%
        </div>
        {label && (
          <div style={{ fontSize: '0.62rem', color: 'var(--sa-text-muted)' }}>{label}</div>
        )}
      </div>
    </div>
  );
}

/* ==========================================================================
   GLASSMORPHISM ANALYTICS / SECTION CARD
   ========================================================================== */
export function SaGlassCard({ title, subtitle, icon: Icon, iconColor = '#7357F6', badge, action, children, className = '' }) {
  return (
    <div className={`sa-glass-card p-3 p-md-4 h-100 d-flex flex-column ${className}`}>
      {(title || action) && (
        <div className="d-flex flex-wrap align-items-start justify-content-between gap-2 mb-3">
          <div className="d-flex align-items-start gap-2.5">
            {Icon && (
              <div
                className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0"
                style={{
                  width: 38,
                  height: 38,
                  background: `${iconColor}1A`,
                  color: iconColor,
                  border: `1px solid ${iconColor}30`,
                }}
              >
                <Icon size={18} />
              </div>
            )}
            <div>
              <div className="d-flex align-items-center gap-2 flex-wrap">
                <h6 className="fw-bold mb-0 font-display" style={{ fontSize: '0.98rem' }}>{title}</h6>
                {badge}
              </div>
              {subtitle && (
                <div className="small mt-0.5" style={{ color: 'var(--sa-text-muted)', fontSize: '0.78rem' }}>
                  {subtitle}
                </div>
              )}
            </div>
          </div>
          {action}
        </div>
      )}
      <div className="flex-grow-1">{children}</div>
    </div>
  );
}

/* ==========================================================================
   PAGE HEADER
   ========================================================================== */
export function SaPageHeader({ title, subtitle, breadcrumbs = [], actions }) {
  return (
    <div className="d-flex flex-wrap align-items-end justify-content-between gap-3 mb-4">
      <div>
        {breadcrumbs.length > 0 && (
          <div className="d-flex align-items-center gap-1.5 small mb-1.5" style={{ color: 'var(--sa-text-muted)', fontSize: '0.77rem' }}>
            {breadcrumbs.map((b, i) => (
              <span key={i} className="d-inline-flex align-items-center gap-1.5">
                {i > 0 && <span style={{ opacity: 0.45 }}>/</span>}
                {b.to ? (
                  <Link to={b.to} className="text-decoration-none fw-medium" style={{ color: 'var(--sa-violet)' }}>
                    {b.label}
                  </Link>
                ) : (
                  <span className="fw-medium">{b.label}</span>
                )}
              </span>
            ))}
          </div>
        )}
        <h3 className="fw-bold font-display mb-1" style={{ letterSpacing: '-0.025em' }}>{title}</h3>
        {subtitle && (
          <p className="mb-0 small" style={{ color: 'var(--sa-text-muted)', maxWidth: 680 }}>
            {subtitle}
          </p>
        )}
      </div>
      {actions && <div className="d-flex align-items-center gap-2 flex-wrap">{actions}</div>}
    </div>
  );
}

/* ==========================================================================
   ACTIVITY TIMELINE
   ========================================================================== */
export function SaActivityTimeline({ items = [], loading = false, emptyText = 'No recent activity recorded.' }) {
  if (loading) {
    return (
      <div className="d-flex flex-column gap-3">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="sa-skeleton" style={{ height: 48 }} />
        ))}
      </div>
    );
  }

  if (!items.length) {
    return <div className="text-center py-4 small" style={{ color: 'var(--sa-text-muted)' }}>{emptyText}</div>;
  }

  return (
    <div className="d-flex flex-column gap-3">
      {items.map((item, idx) => (
        <div key={item.id || idx} className="d-flex gap-3 position-relative">
          <div className="d-flex flex-column align-items-center flex-shrink-0">
            <span
              className="rounded-circle d-inline-block mt-1"
              style={{
                width: 10,
                height: 10,
                background: item.color || 'var(--sa-violet)',
                boxShadow: `0 0 0 4px ${(item.color || '#7357F6')}24`,
              }}
            />
            {idx < items.length - 1 && (
              <span
                className="flex-grow-1 mt-1"
                style={{ width: 2, background: 'var(--sa-border)' }}
              />
            )}
          </div>
          <div className="flex-grow-1 pb-1" style={{ minWidth: 0 }}>
            <div className="small fw-semibold text-truncate" style={{ color: 'var(--sa-text-primary)' }}>
              {item.title}
            </div>
            <div className="d-flex align-items-center justify-content-between gap-2 mt-0.5">
              <span style={{ fontSize: '0.73rem', color: 'var(--sa-text-muted)' }}>{item.description}</span>
              <span className="font-mono flex-shrink-0" style={{ fontSize: '0.69rem', color: 'var(--sa-text-muted)' }}>
                {item.time}
              </span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ==========================================================================
   DATA TABLE
   ========================================================================== */
export function SaDataTable({
  columns = [],
  data = [],
  loading = false,
  searchPlaceholder = 'Search records...',
  filters = null,
  dateFilter = true,
  dateField = null,
  pageSize = 10,
  emptyTitle = 'No matching records',
  emptySubtitle = 'Try adjusting your search query or filters.',
  showSno = true,
}) {
  const [search, setSearch] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [sortCol, setSortCol] = useState(null);
  const [sortDir, setSortDir] = useState('asc');
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    let rows = Array.isArray(data) ? data : [];
    if (dateFilter && (dateFrom || dateTo)) {
      rows = filterRowsByDate(rows, dateFrom, dateTo, dateField);
    }
    const q = search.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((row) =>
      columns.some((col) => {
        if (!col.accessor) return false;
        const val = typeof col.accessor === 'function' ? col.accessor(row) : row[col.accessor];
        return String(val ?? '').toLowerCase().includes(q);
      })
    );
  }, [data, search, dateFilter, dateFrom, dateTo, dateField, columns]);

  const sorted = useMemo(() => {
    if (!sortCol) return filtered;
    const col = columns.find((c) => c.header === sortCol);
    if (!col) return filtered;
    return [...filtered].sort((a, b) => {
      const av = typeof col.accessor === 'function' ? col.accessor(a) : a[col.accessor];
      const bv = typeof col.accessor === 'function' ? col.accessor(b) : b[col.accessor];
      const cmp = String(av ?? '').localeCompare(String(bv ?? ''), undefined, { numeric: true });
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [filtered, sortCol, sortDir, columns]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paged = sorted.slice((safePage - 1) * pageSize, safePage * pageSize);

  const handleSort = (col) => {
    if (!col.sortable) return;
    if (sortCol === col.header) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortCol(col.header);
      setSortDir('asc');
    }
  };

  return (
    <div className="sa-table-container">
      {/* Toolbar */}
      <div
        className="p-3 p-md-3 border-bottom d-flex flex-wrap align-items-center justify-content-between gap-2"
        style={{ borderColor: 'var(--sa-border)', background: 'var(--sa-surface-alt)' }}
      >
        <div className="position-relative" style={{ width: 'min(100%, 300px)' }}>
          <Search size={15} className="position-absolute top-50 translate-middle-y" style={{ left: 12, color: 'var(--sa-text-muted)' }} />
          <input
            type="text"
            className="form-control form-control-sm ps-5"
            placeholder={searchPlaceholder}
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>
        <div className="d-flex align-items-center gap-2 flex-wrap">
          {dateFilter && (
            <div className="d-flex align-items-center gap-1 flex-wrap">
              <Calendar size={14} style={{ color: 'var(--sa-text-muted)' }} />
              <input
                type="date"
                className="form-control form-control-sm"
                style={{ width: 136 }}
                title="From Date"
                value={dateFrom}
                onChange={(e) => {
                  setDateFrom(e.target.value);
                  setPage(1);
                }}
              />
              <span className="small" style={{ color: 'var(--sa-text-muted)' }}>–</span>
              <input
                type="date"
                className="form-control form-control-sm"
                style={{ width: 136 }}
                title="To Date"
                value={dateTo}
                onChange={(e) => {
                  setDateTo(e.target.value);
                  setPage(1);
                }}
              />
              {(dateFrom || dateTo) && (
                <button
                  type="button"
                  className="btn btn-sm btn-outline-secondary py-1 px-2"
                  title="Clear dates"
                  onClick={() => {
                    setDateFrom('');
                    setDateTo('');
                    setPage(1);
                  }}
                >
                  <X size={13} />
                </button>
              )}
            </div>
          )}
          {filters}
        </div>
      </div>

      {/* Table */}
      <div className="table-responsive">
        <table className="table sa-table align-middle">
          <thead>
            <tr>
              {showSno && <th style={{ width: 64 }}>S.No.</th>}
              {columns.map((col) => (
                <th
                  key={col.header}
                  onClick={() => handleSort(col)}
                  style={{ cursor: col.sortable ? 'pointer' : 'default' }}
                >
                  <span className="d-inline-flex align-items-center gap-1">
                    {col.header}
                    {col.sortable && <ArrowUpDown size={12} style={{ opacity: sortCol === col.header ? 1 : 0.4 }} />}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              [...Array(5)].map((_, idx) => (
                <tr key={idx}>
                  <td colSpan={columns.length + (showSno ? 1 : 0)}>
                    <div className="sa-skeleton" style={{ height: 22 }} />
                  </td>
                </tr>
              ))
            ) : paged.length === 0 ? (
              <tr>
                <td colSpan={columns.length + (showSno ? 1 : 0)} className="text-center py-5">
                  <Inbox size={30} className="mb-2" style={{ color: 'var(--sa-text-muted)', opacity: 0.6 }} />
                  <div className="fw-semibold">{emptyTitle}</div>
                  <div className="small" style={{ color: 'var(--sa-text-muted)' }}>{emptySubtitle}</div>
                </td>
              </tr>
            ) : (
              paged.map((row, idx) => (
                <tr key={row.id || idx}>
                  {showSno && (
                    <td className="font-mono small" style={{ color: 'var(--sa-text-muted)' }}>
                      {(safePage - 1) * pageSize + idx + 1}
                    </td>
                  )}
                  {columns.map((col) => (
                    <td key={col.header}>
                      {col.render ? col.render(row) : typeof col.accessor === 'function' ? col.accessor(row) : row[col.accessor]}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {!loading && sorted.length > 0 && (
        <div
          className="px-3 py-2.5 border-top d-flex flex-wrap align-items-center justify-content-between gap-2 small"
          style={{ borderColor: 'var(--sa-border)', color: 'var(--sa-text-muted)' }}
        >
          <span>
            Showing <strong>{(safePage - 1) * pageSize + 1}</strong>–<strong>{Math.min(safePage * pageSize, sorted.length)}</strong> of{' '}
            <strong>{sorted.length}</strong>
          </span>
          <div className="d-flex align-items-center gap-1">
            <button
              type="button"
              className="sa-icon-btn"
              style={{ width: 32, height: 32 }}
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              aria-label="Previous page"
            >
              <ChevronLeft size={15} />
            </button>
            <span className="px-2 fw-semibold">
              {safePage} / {totalPages}
            </span>
            <button
              type="button"
              className="sa-icon-btn"
              style={{ width: 32, height: 32 }}
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              aria-label="Next page"
            >
              <ChevronRight size={15} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ==========================================================================
   GLASSMORPHISM MODAL & CONFIRM DIALOG
   ========================================================================== */
export function SaModal({ open, onClose, title, subtitle, children, size = 'md' }) {
  const reduce = useReducedMotion();
  const maxW = { sm: 420, md: 580, lg: 840, xl: 1040 }[size] || 580;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="sa-portal position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
          style={{
            backgroundColor: 'rgba(11, 16, 32, 0.72)',
            backdropFilter: 'blur(8px)',
            WebkitBackdropFilter: 'blur(8px)',
            zIndex: 1060,
          }}
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reduce ? undefined : { opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
        >
          <motion.div
            className="w-100 d-flex flex-column overflow-hidden"
            style={{
              maxWidth: maxW,
              maxHeight: '90vh',
              background: 'var(--sa-surface, #FFFFFF)',
              color: 'var(--sa-text-primary, #0F172A)',
              border: '1px solid var(--sa-border-strong, rgba(115, 87, 246, 0.28))',
              borderRadius: 22,
              boxShadow: 'var(--sa-shadow-lg, 0 26px 60px rgba(11, 16, 32, 0.45))',
            }}
            initial={reduce ? false : { opacity: 0, scale: 0.95, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="px-4 py-3 border-bottom d-flex align-items-center justify-content-between"
              style={{ borderColor: 'var(--sa-border)', background: 'var(--sa-surface-alt)' }}
            >
              <div>
                <h5 className="mb-0 fw-bold font-display">{title}</h5>
                {subtitle && (
                  <div className="small mt-0.5" style={{ color: 'var(--sa-text-muted)', fontSize: '0.78rem' }}>
                    {subtitle}
                  </div>
                )}
              </div>
              <button type="button" className="sa-icon-btn" style={{ width: 34, height: 34 }} onClick={onClose} aria-label="Close modal">
                <X size={16} />
              </button>
            </div>
            <div className="p-4 overflow-auto">{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}

export function SaConfirmDialog({
  open,
  onClose,
  onConfirm,
  title = 'Confirm Action',
  message,
  confirmLabel = 'Confirm',
  variant = 'danger',
}) {
  return (
    <SaModal open={open} onClose={onClose} title={title} size="sm">
      <div className="d-flex align-items-start gap-3 mb-4">
        <div
          className="rounded-3 d-flex align-items-center justify-content-center flex-shrink-0"
          style={{
            width: 42,
            height: 42,
            background: variant === 'danger' ? 'rgba(255, 120, 107, 0.16)' : 'rgba(244, 185, 66, 0.18)',
            color: variant === 'danger' ? '#DC2626' : '#D97706',
          }}
        >
          <AlertTriangle size={20} />
        </div>
        <p className="mb-0 small" style={{ color: 'var(--sa-text-secondary)', lineHeight: 1.55 }}>
          {message}
        </p>
      </div>
      <div className="d-flex justify-content-end gap-2">
        <button type="button" className="btn sa-btn-ghost" onClick={onClose}>
          Cancel
        </button>
        <button
          type="button"
          className={`btn ${variant === 'danger' ? 'btn-danger' : 'sa-btn-primary'}`}
          style={{ borderRadius: 12 }}
          onClick={onConfirm}
        >
          {confirmLabel}
        </button>
      </div>
    </SaModal>
  );
}
