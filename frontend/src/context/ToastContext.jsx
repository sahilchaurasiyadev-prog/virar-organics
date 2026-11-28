import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

const ToastContext = createContext(null);
const DISMISS_AFTER_MS = 3500;

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);
  const timer = useRef(null);

  const dismiss = useCallback(() => {
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = null;
    setToast(null);
  }, []);

  const showToast = useCallback((message, variant = 'success') => {
    if (timer.current) window.clearTimeout(timer.current);
    setToast({ message, variant, id: Date.now() });
    timer.current = window.setTimeout(() => {
      setToast(null);
      timer.current = null;
    }, DISMISS_AFTER_MS);
  }, []);

  useEffect(() => () => {
    if (timer.current) window.clearTimeout(timer.current);
  }, []);

  return (
    <ToastContext.Provider value={showToast}>
      {children}
      {toast && (
        <div className={`toast-banner toast-${toast.variant}`} role={toast.variant === 'error' ? 'alert' : 'status'} key={toast.id}>
          <span className="toast-icon" aria-hidden="true">{toast.variant === 'error' ? '!' : '✓'}</span>
          <span>{toast.message}</span>
          <button type="button" className="toast-dismiss" onClick={dismiss} aria-label="Dismiss notification">×</button>
        </div>
      )}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const showToast = useContext(ToastContext);
  if (!showToast) throw new Error('useToast must be used within ToastProvider');
  return showToast;
}
