'use client';

import React from 'react';

export interface MsTravElleSuggestion {
  id: string;
  text: string;
}

export interface MsTravElleSuggestionsProps {
  items: MsTravElleSuggestion[];
}

const MsTravElleSuggestions: React.FC<MsTravElleSuggestionsProps> = ({ items }) => {
  if (!items.length) return null;

  return (
    <ul className="space-y-1 text-xs text-zinc-100">
      {items.map((item) => (
        <li
          key={item.id}
          className="rounded-md border border-zinc-800 bg-zinc-950/80 px-2 py-1"
        >
          {item.text}
        </li>
      ))}
    </ul>
  );
};

export default MsTravElleSuggestions;
