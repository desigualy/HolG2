'use client';

import React from 'react';

export interface ThemeTogglerProps {
  theme: 'dark' | 'light';
  onToggle?: () => void;
}

const ThemeToggler: React.FC<ThemeTogglerProps> = ({ theme, onToggle }) => {
  return (
    <button
      type="button"
      onClick={onToggle}
      className="rounded-md border border-zinc-700 bg-zinc-900 px-2 py-1 text-[11px] text-zinc-100"
    >
      Theme: {theme}
    </button>
  );
};

export default ThemeToggler;
