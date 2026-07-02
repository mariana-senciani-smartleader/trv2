import { useCallback, useRef, useState, type ReactNode } from 'react';
import { ToastContext, type ToastInput } from './ToastContext';
import { Toast, type ToastItem } from './Toast';
import styles from './Toast.module.css';

const DEFAULT_DURATION = 4000;
const EXIT_DURATION = 200;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const timersRef = useRef<Map<string, number>>(new Map());

  const dismiss = useCallback((id: string) => {
    const exitTimer = timersRef.current.get(id);
    if (exitTimer !== undefined) {
      window.clearTimeout(exitTimer);
      timersRef.current.delete(id);
    }
    setToasts((prev) =>
      prev.map((t) => (t.id === id ? { ...t, exiting: true } : t)),
    );
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, EXIT_DURATION);
  }, []);

  const show = useCallback((input: ToastInput) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const item: ToastItem = {
      id,
      message: input.message,
      variant: input.variant ?? 'success',
      action: input.action,
    };
    setToasts((prev) => [...prev, item]);
    const timer = window.setTimeout(() => dismiss(id), input.durationMs ?? DEFAULT_DURATION);
    timersRef.current.set(id, timer);
  }, [dismiss]);

  return (
    <ToastContext value={{ show }}>
      {children}
      <div className={styles.viewport} aria-live="polite" aria-atomic="false">
        {toasts.map((t) => (
          <Toast key={t.id} toast={t} onDismiss={dismiss} />
        ))}
      </div>
    </ToastContext>
  );
}
