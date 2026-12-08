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

export default function ChartCard({ title, subtitle, children, action }) {
  return (
    <div className="erp-card p-3 h-100 d-flex flex-column">
      <div className="d-flex align-items-start justify-content-between mb-3">
        <div>
          <h6 className="fw-bold mb-0 font-display">{title}</h6>
          {subtitle && (
            <div className="small" style={{ color: 'var(--text-muted)' }}>
              {subtitle}
            </div>
          )}
        </div>
        {action}
      </div>
      <div className="flex-grow-1 position-relative" style={{ minHeight: 240 }}>
        {children}
      </div>
    </div>
  );
}
