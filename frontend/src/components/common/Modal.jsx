import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

export default function Modal({ open, onClose, title, subtitle, children, footer, size = 'md', centerTitle = false }) {
  const reduce = useReducedMotion();
  const maxW = { sm: 420, md: 580, lg: 840, xl: 1060 }[size] || 580;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
          style={{
            backgroundColor: 'rgba(9, 11, 16, 0.72)',
            backdropFilter: 'blur(6px)',
            WebkitBackdropFilter: 'blur(6px)',
            zIndex: 1060,
          }}
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reduce ? undefined : { opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onClose}
        >
          <motion.div
            className="erp-card-elevated w-100 d-flex flex-column overflow-hidden"
            style={{
              maxWidth: maxW,
              maxHeight: '90vh',
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-color)',
            }}
            initial={reduce ? false : { opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className={`px-4 py-3 border-bottom d-flex align-items-center ${centerTitle ? 'justify-content-center text-center position-relative' : 'justify-content-between'}`}
              style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-surface-alt)' }}
            >
              <div>
                <h5 className="mb-0 fw-bold font-display">{title}</h5>
                {subtitle && (
                  <div className="small mt-0.5" style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>
                    {subtitle}
                  </div>
                )}
              </div>
              <button
                type="button"
                className={`icon-btn ${centerTitle ? 'position-absolute end-0 me-3' : ''}`}
                style={{ width: 32, height: 32 }}
                onClick={onClose}
                aria-label="Close modal"
              >
                <X size={16} />
              </button>
            </div>
            <div className="p-4 overflow-auto">{children}</div>
            {footer && (
              <div
                className="px-4 py-3 border-top d-flex align-items-center justify-content-end gap-2"
                style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-surface-alt)' }}
              >
                {footer}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
