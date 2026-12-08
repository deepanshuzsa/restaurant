import { AlertCircle, RefreshCw } from 'lucide-react';

export default function ErrorState({
  title = 'Unable to load data',
  message = 'Something went wrong while fetching records. Please try again.',
  onRetry,
}) {
  return (
    <div className="erp-card p-4 p-md-5 text-center d-flex flex-column align-items-center justify-content-center">
      <div
        className="d-inline-flex align-items-center justify-content-center rounded-circle mb-3"
        style={{ width: 52, height: 52, background: 'rgba(220, 69, 69, 0.14)', color: '#DC4545' }}
      >
        <AlertCircle size={24} />
      </div>
      <h6 className="fw-bold font-display mb-1">{title}</h6>
      <p className="small mb-3" style={{ color: 'var(--text-muted)', maxWidth: 380 }}>
        {message}
      </p>
      {onRetry && (
        <button type="button" className="btn btn-sm btn-erp-primary d-inline-flex align-items-center gap-1.5" onClick={onRetry}>
          <RefreshCw size={14} /> Retry
        </button>
      )}
    </div>
  );
}
