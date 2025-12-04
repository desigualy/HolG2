'use client';

import React, { useState } from 'react';

export interface LoginFormProps {
  onSubmit?: (payload: { email: string; password: string }) => Promise<void> | void;
}

const LoginForm: React.FC<LoginFormProps> = ({ onSubmit }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (onSubmit) {
      await onSubmit({ email, password });
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3 text-xs text-zinc-100">
      <div className="space-y-1">
        <label className="block text-[11px] text-zinc-400">Email</label>
        <input
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded-md border border-zinc-700 bg-black px-2 py-1 text-xs outline-none focus:border-emerald-500"
        />
      </div>
      <div className="space-y-1">
        <label className="block text-[11px] text-zinc-400">Password</label>
        <input
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full rounded-md border border-zinc-700 bg-black px-2 py-1 text-xs outline-none focus:border-emerald-500"
        />
      </div>
      <button
        type="submit"
        className="mt-1 inline-flex w-full items-center justify-center rounded-md bg-emerald-600 px-3 py-1.5 text-[11px] font-semibold text-black hover:bg-emerald-500"
      >
        Continue
      </button>
    </form>
  );
};

export default LoginForm;
