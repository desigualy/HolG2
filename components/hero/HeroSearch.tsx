'use client';

import React, { useState } from 'react';

export interface HeroSearchProps {
  onSearch?: (q: string) => void;
}

const HeroSearch: React.FC<HeroSearchProps> = ({ onSearch }) => {
  const [value, setValue] = useState('');

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onSearch?.(value);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex w-full max-w-xl items-center rounded-full border border-zinc-700 bg-black/70 px-3 py-1 text-xs"
    >
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Search trips, cities, ideas…"
        className="mr-2 flex-1 bg-transparent text-zinc-100 outline-none placeholder:text-zinc-500"
      />
      <button
        type="submit"
        className="rounded-full bg-emerald-600 px-3 py-1 text-[11px] font-semibold text-black hover:bg-emerald-500"
      >
        Search
      </button>
    </form>
  );
};

export default HeroSearch;
