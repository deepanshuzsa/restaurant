import { Inbox } from 'lucide-react';

export default function EmptyState({
  icon: Icon = Inbox,
  title = 'No data available',
  subtitle = 'There are no records matching your current view.',
  action = null,
}) {
  return (
    <div className="d-flex flex-column align-items-center justify-content-center text-center py-5 px-3">
      <div
        className="d-inline-flex align-items-center justify-content-center rounded-circle mb-3"
        style={{
          width: 58,
          height: 58,
          background: 'var(--panel-accent-soft)',
          color: 'var(--panel-accent)',
        }}
      >
        <Icon size={26} />
      </div>
      <h6 className="fw-bold font-display mb-1" style={{ color: 'var(--text-primary)' }}>
        {title}
      </h6>
      <p className="small mb-3" style={{ color: 'var(--text-muted)', maxWidth: 360 }}>
        {subtitle}
      </p>
      {action}
    </div>
  );
}
