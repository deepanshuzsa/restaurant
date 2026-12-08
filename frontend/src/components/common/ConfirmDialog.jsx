import { AlertTriangle } from 'lucide-react';
import Modal from './Modal';

export default function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title = 'Confirm Action',
  message = 'Are you sure you want to proceed? This action cannot be undone.',
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'danger', // 'danger' | 'warning' | 'primary'
  loading = false,
}) {
  const iconColors = {
    danger: { bg: 'rgba(220, 69, 69, 0.14)', color: '#DC4545', btnClass: 'btn-danger' },
    warning: { bg: 'rgba(230, 162, 60, 0.16)', color: '#D98A1A', btnClass: 'btn-warning text-dark' },
    primary: { bg: 'var(--panel-accent-soft)', color: 'var(--panel-accent)', btnClass: 'btn-erp-primary' },
  };
  const cfg = iconColors[variant] || iconColors.danger;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      size="sm"
      footer={
        <>
          <button type="button" className="btn btn-sm btn-erp-ghost px-3" onClick={onClose} disabled={loading}>
            {cancelLabel}
          </button>
          <button type="button" className={`btn btn-sm fw-semibold px-3 ${cfg.btnClass}`} onClick={onConfirm} disabled={loading}>
            {loading ? 'Processing...' : confirmLabel}
          </button>
        </>
      }
    >
      <div className="d-flex align-items-start gap-3">
        <div
          className="rounded-3 d-flex align-items-center justify-content-center flex-shrink-0"
          style={{ width: 42, height: 42, background: cfg.bg, color: cfg.color }}
        >
          <AlertTriangle size={20} />
        </div>
        <div className="small" style={{ color: 'var(--text-secondary)', lineHeight: 1.55 }}>
          {message}
        </div>
      </div>
    </Modal>
  );
}
