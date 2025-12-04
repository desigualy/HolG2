'use client';

import React from 'react';

export interface AuthenticationModalProps {
  open: boolean;
  mode?: 'login' | 'register' | 'reset';
  title?: string;
  onClose?: () => void;
  children?: React.ReactNode;
}

const AuthenticationModal: React.FC<AuthenticationModalProps> = ({
  open,
  mode = 'login',
  title,
  onClose,
  children,
}) => {
  if (!open) return null;

  const heading = title ?? {
    login: 'Sign in',
    register: 'Create account',
    reset: 'Reset password',
  }[mode];

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/70">
      <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-950/95 p-4 shadow-xl">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-zinc-100">{heading}</h2>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="rounded-full px-2 py-1 text-[11px] text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100"
            >
              Close
            </button>
          )}
        </div>
        <div className="text-xs text-zinc-200">{children}</div>
      </div>
    </div>
  );
};

export default AuthenticationModal;
