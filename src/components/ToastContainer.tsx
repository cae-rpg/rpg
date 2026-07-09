import { useEffect, useRef } from "react";
import type { Toast } from "../game/types";

type Props = {
  onRemove: (id: string) => void;
  toasts: Toast[];
};

export function ToastContainer({ onRemove, toasts }: Props) {
  const timersRef = useRef<Map<string, number>>(new Map());
  const onRemoveRef = useRef(onRemove);

  useEffect(() => {
    onRemoveRef.current = onRemove;
  }, [onRemove]);

  useEffect(() => {
    const timers = timersRef.current;
    const activeIds = new Set(toasts.map((toast) => toast.id));

    for (const [id, timerId] of timers) {
      if (!activeIds.has(id)) {
        window.clearTimeout(timerId);
        timers.delete(id);
      }
    }

    for (const toast of toasts) {
      if (timers.has(toast.id)) {
        continue;
      }

      const remainingMs = Math.max(0, 3000 - (Date.now() - toast.createdAt));
      const timerId = window.setTimeout(() => {
        timers.delete(toast.id);
        onRemoveRef.current(toast.id);
      }, remainingMs);
      timers.set(toast.id, timerId);
    }
  }, [toasts]);

  useEffect(() => {
    return () => {
      for (const timerId of timersRef.current.values()) {
        window.clearTimeout(timerId);
      }
      timersRef.current.clear();
    };
  }, []);

  if (toasts.length === 0) {
    return null;
  }

  return (
    <div className="toast-stack" aria-live="polite">
      {toasts.map((toast) => (
        <button
          className={`toast-card toast-${toast.type}`}
          key={toast.id}
          onClick={() => onRemove(toast.id)}
          type="button"
        >
          <strong>{toast.title}</strong>
          {toast.message && <span>{toast.message}</span>}
        </button>
      ))}
    </div>
  );
}
