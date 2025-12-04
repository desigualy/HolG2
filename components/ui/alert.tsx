'use client';

import * as React from 'react';
import { cn } from '@/lib/utils/cn';

export type AlertVariant =
  | 'default'
  | 'info'
  | 'success'
  | 'warning'
  | 'destructive';

export interface AlertProps
  extends React.HTMLAttributes<HTMLDivElement> {
  variant?: AlertVariant;
}

const variantClasses: Record<AlertVariant, string> = {
  default:
    'border-soft-gray-200 bg-soft-background text-soft-primary',
  info: 'border-soft-accent bg-soft-accent/5 text-soft-accent',
  success:
    'border-emerald-200 bg-emerald-50 text-emerald-800',
  warning:
    'border-amber-200 bg-amber-50 text-amber-800',
  destructive:
    'border-soft-error/40 bg-soft-error/5 text-soft-error',
};

const baseClasses =
  'relative w-full rounded-xl border px-4 py-3 text-sm shadow-sm';

export const Alert: React.FC<AlertProps> = ({
  className,
  variant = 'default',
  role,
  ...props
}) => {
  const resolvedRole = role ?? 'alert';

  return (
    <div
      role={resolvedRole}
      className={cn(baseClasses, variantClasses[variant], className)}
      {...props}
    />
  );
};

export interface AlertTitleProps
  extends React.HTMLAttributes<HTMLHeadingElement> {}

export const AlertTitle: React.FC<AlertTitleProps> = ({
  className,
  ...props
}) => (
  <h5
    className={cn(
      'mb-1 text-xs font-semibold tracking-wide text-soft-primary uppercase',
      className,
    )}
    {...props}
  />
);

export interface AlertDescriptionProps
  extends React.HTMLAttributes<HTMLParagraphElement> {}

export const AlertDescription: React.FC<AlertDescriptionProps> = ({
  className,
  ...props
}) => (
  <p
    className={cn(
      'text-xs leading-relaxed text-soft-gray',
      className,
    )}
    {...props}
  />
);

export default Alert;
