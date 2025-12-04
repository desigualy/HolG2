import React from 'react';

export interface CartElleSuggestion {
  id: string;
  text: string;
}

export interface CartElleSuggestionsProps {
  items: CartElleSuggestion[];
}

const CartElleSuggestions: React.FC<CartElleSuggestionsProps> = ({ items }) => {
  if (!items.length) return null;

  return (
    <ul className="space-y-1 text-xs text-emerald-100">
      {items.map((s) => (
        <li
          key={s.id}
          className="rounded-md border border-emerald-700/70 bg-black/60 px-2 py-1"
        >
          {s.text}
        </li>
      ))}
    </ul>
  );
};

export default CartElleSuggestions;
