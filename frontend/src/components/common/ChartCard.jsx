import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
  Filler
);

export default function ChartCard({
  title,
  subtitle,
  children,
  action,
  icon: Icon,
  minHeight = 250,
  badge,
}) {
  return (
    <div className="erp-card p-3 p-md-4 h-100 d-flex flex-column">
      <div className="d-flex align-items-start justify-content-between gap-2 mb-3">
        <div className="d-flex align-items-start gap-2.5">
          {Icon && (
            <div
              className="rounded-3 d-flex align-items-center justify-content-center flex-shrink-0 mt-0.5"
              style={{
                width: 34,
                height: 34,
                background: 'var(--panel-accent-soft)',
                color: 'var(--panel-accent)',
              }}
            >
              <Icon size={17} />
            </div>
          )}
          <div>
            <div className="d-flex align-items-center gap-2">
              <h6 className="fw-bold mb-0 font-display">{title}</h6>
              {badge}
            </div>
            {subtitle && (
              <div className="small mt-0.5" style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>
                {subtitle}
              </div>
            )}
          </div>
        </div>
        {action}
      </div>
      <div className="flex-grow-1 position-relative" style={{ minHeight }}>
        {children}
      </div>
    </div>
  );
}
