
import React, { useState, FormEvent } from 'react';

export interface ChInputProps {
  onSend: (text: string) => void;
}

const ChInput: React.FC<ChInputProps> = ({ onSend }) => {
  const [value, setValue] = useState('');
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const t = value.trim();
    if (!t) return;
    onSend(t);
    setValue('');
  };
  return (
    <form onSubmit={submit} className="flex items-center gap-2">
      <input
        value={value}
        onChange={e=>setValue(e.target.value)}
        className="flex-1 bg-black border border-zinc-800 rounded-lg px-3 py-2 text-sm text-zinc-200"
        placeholder="Speak to Ch@..."
      />
      <button
        type="submit"
        className="px-3 py-2 bg-emerald-600 text-black text-sm rounded-lg hover:bg-emerald-500"
      >
        Send
      </button>
    </form>
  );
};
export default ChInput;
