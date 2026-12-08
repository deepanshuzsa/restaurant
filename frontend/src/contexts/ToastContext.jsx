import { createContext, useCallback, useContext, useState } from 'react';
import { CheckCircle2, AlertTriangle, XCircle, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  }, []);

  const icons = {
    success: <CheckCircle2 size={18} className="text-success" />,
    error: <XCircle size={18} className="text-danger" />,
    warning: <AlertTriangle size={18} className="text-warning" />,
    info: <Info size={18} className="text-info" />,
  };

  return (
    <ToastContext.Provider value={{ addToast }}>
      {children}
      <div
        className="position-fixed top-0 end-0 p-3 d-flex flex-column gap-2"
        style={{ zIndex: 2000, maxWidth: 380 }}
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            className="erp-card toast-enter d-flex align-items-center gap-2 px-3 py-2 shadow-lg"
          >
            {icons[t.type] || icons.info}
            <span className="small fw-medium flex-grow-1">{t.message}</span>
            <button
              type="button"
              className="btn btn-sm p-0 border-0 text-muted"
              onClick={() => setToasts((prev) => prev.filter((x) => x.id !== t.id))}
            >
              <X size={14} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
