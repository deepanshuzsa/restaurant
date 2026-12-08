import { X } from 'lucide-react';

export default function Modal({ open, onClose, title, children, footer, size = 'md' }) {
  if (!open) return null;

  const maxW = { sm: 420, md: 580, lg: 820, xl: 1020 }[size] || 580;

  return (
    <div
      className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
      style={{ backgroundColor: 'rgba(10, 10, 14, 0.65)', backdropFilter: 'blur(4px)', zIndex: 1060 }}
      onClick={onClose}
    >
      <div
        className="erp-card w-100 d-flex flex-column shadow-lg"
        style={{ maxWidth: maxW, maxHeight: '90vh', animation: 'fadeSlideUp 180ms ease-out' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="px-4 py-3 border-bottom d-flex align-items-center justify-content-between"
          style={{ borderColor: 'var(--border-color)' }}
        >
          <h5 className="mb-0 fw-bold font-display">{title}</h5>
          <button
            type="button"
            className="btn btn-sm p-1 border-0"
            style={{ color: 'var(--text-secondary)' }}
            onClick={onClose}
          >
            <X size={18} />
          </button>
        </div>
        <div className="p-4 overflow-auto">{children}</div>
        {footer && (
          <div
            className="px-4 py-3 border-top d-flex align-items-center justify-content-end gap-2"
            style={{ borderColor: 'var(--border-color)' }}
          >
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
