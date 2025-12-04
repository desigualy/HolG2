'use client';

import * as React from 'react';

export type ToastVariant = 'default' | 'destructive' | 'success' | 'info';

export interface ToastAction {
  label: string;
  onClick: () => void;
}

export interface Toast {
  id: string;
  title?: string;
  description?: string;
  variant?: ToastVariant;
  duration?: number;
  action?: ToastAction;
}

export interface ToastContextValue {
  toasts: Toast[];
  showToast: (toast: Omit<Toast, 'id'>) => void;
  dismiss: (id: string) => void;
  dismissAll: () => void;
}

const ToastContext = React.createContext<ToastContextValue | null>(
  null
);

let idCounter = 0;
const nextToastId = () => {
  idCounter += 1;
  return `toast_${idCounter.toString(16)}_${Date.now().toString(16)}`;
};

export function ToastProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [toasts, setToasts] = React.useState<Toast[]>([]);

  const showToast = React.useCallback((toast: Omit<Toast, 'id'>) => {
    const id = nextToastId();
    const duration =
      typeof toast.duration === 'number'
        ? toast.duration
        : 5000;

    const next: Toast = {
      id,
      title: toast.title,
      description: toast.description,
      variant: toast.variant ?? 'default',
      duration,
      action: toast.action,
    };

    setToasts((current) => [...current, next]);

    if (duration > 0) {
      window.setTimeout(() => {
        setToasts((current) =>
          current.filter((t) => t.id !== id)
        );
      }, duration);
    }
  }, []);

  const dismiss = React.useCallback((id: string) => {
    setToasts((current) => current.filter((t) => t.id !== id));
  }, []);

  const dismissAll = React.useCallback(() => {
    setToasts([]);
  }, []);

  const value: ToastContextValue = React.useMemo(
    () => ({
      toasts,
      showToast,
      dismiss,
      dismissAll,
    }),
    [toasts, showToast, dismiss, dismissAll]
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
    </ToastContext.Provider>
  );
}

/**
 * Hook for imperative toast usage:
 *
 * const { toast } = useToast();
 * toast({ title: 'Saved', description: 'Your trip was saved.' });
 */
export function useToast() {
  const ctx = React.useContext(ToastContext);
  if (!ctx) {
    throw new Error(
      'useToast must be used within a <ToastProvider />'
    );
  }

  const toast = React.useCallback(
    (options: Omit<Toast, 'id'>) => ctx.showToast(options),
    [ctx]
  );

  return {
    ...ctx,
    toast,
  };
}

/**
 * Optional shortcut for one-off imports: `import { toast } from "@/components/ui/use-toast"`
 * Must be wired via a top-level ToastProvider in the app tree.
 */
export function createToastDispatcher(ctx: ToastContextValue) {
  return (options: Omit<Toast, 'id'>) => ctx.showToast(options);
}
