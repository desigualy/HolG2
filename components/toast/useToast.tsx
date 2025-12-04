// components/toast/useToast.tsx
'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useState,
  ReactNode,
} from 'react';

export type ToastEmotion = 'positive' | 'informative' | 'concerned' | 'neutral';

export interface ToastOptions {
  duration?: number;
  emotion?: ToastEmotion;
}

export interface ToastItem {
  id: number;
  title: string;
  message?: string;
  emotion?: ToastEmotion;
}

export interface RawToastOptions {
  title: string;
  description?: string;
  emotion?: ToastEmotion;
  duration?: number;
}

interface ToastContextValue {
  toasts: ToastItem[];
  showToast: (title: string, message?: string, options?: ToastOptions) => void;
  showSuccess: (title: string, message?: string, options?: ToastOptions) => void;
  showError: (title: string, message?: string, options?: ToastOptions) => void;
  showWarning: (title: string, message?: string, options?: ToastOptions) => void;
  removeToast: (id: number) => void;
  toast: (options: RawToastOptions) => void;
}

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

let idCounter = 0;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const removeToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (title: string, message?: string, options?: ToastOptions) => {
      const id = ++idCounter;
      const emotion = options?.emotion;
      setToasts((prev) => [...prev, { id, title, message, emotion }]);

      const duration = options?.duration ?? 4000;
      if (duration > 0 && typeof window !== 'undefined') {
        window.setTimeout(() => removeToast(id), duration);
      }
    },
    [removeToast]
  );

  const showSuccess = useCallback(
    (title: string, message?: string, options?: ToastOptions) =>
      showToast(title, message, {
        ...options,
        emotion: options?.emotion ?? 'positive',
      }),
    [showToast]
  );

  const showError = useCallback(
    (title: string, message?: string, options?: ToastOptions) =>
      showToast(title, message, {
        ...options,
        emotion: options?.emotion ?? 'concerned',
      }),
    [showToast]
  );

  const showWarning = useCallback(
    (title: string, message?: string, options?: ToastOptions) =>
      showToast(title, message, {
        ...options,
        emotion: options?.emotion ?? 'informative',
      }),
    [showToast]
  );

  const toast = useCallback(
    (options: RawToastOptions) => {
      showToast(options.title, options.description, {
        emotion: options.emotion,
        duration: options.duration,
      });
    },
    [showToast]
  );

  const value: ToastContextValue = {
    toasts,
    showToast,
    showSuccess,
    showError,
    showWarning,
    removeToast,
    toast,
  };

  return (
    <ToastContext.Provider value={value}>
      {children}
      <ToastViewport toasts={toasts} onDismiss={removeToast} />
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return ctx;
}

function ToastViewport({
  toasts,
  onDismiss,
}: {
  toasts: ToastItem[];
  onDismiss: (id: number) => void;
}) {
  if (!toasts.length) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={[
            'rounded-md px-4 py-3 shadow-md text-sm bg-soft-surface text-soft-foreground border',
            toast.emotion === 'positive'
              ? 'border-emerald-500'
              : toast.emotion === 'concerned'
              ? 'border-red-500'
              : toast.emotion === 'informative'
              ? 'border-blue-500'
              : 'border-slate-500',
          ].join(' ')}
        >
          <div className="font-medium">{toast.title}</div>
          {toast.message && (
            <div className="mt-1 text-xs opacity-80">{toast.message}</div>
          )}
          <button
            type="button"
            className="mt-2 text-[10px] underline"
            onClick={() => onDismiss(toast.id)}
          >
            Dismiss
          </button>
        </div>
      ))}
    </div>
  );
}
