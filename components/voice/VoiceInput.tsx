
import React, { useState, FormEvent } from 'react';

export interface VoiceInputProps {
  onSubmit: (text: string) => void;
  placeholder?: string;
  disabled?: boolean;
}

const VoiceInput: React.FC<VoiceInputProps> = ({
  onSubmit,
  placeholder = 'Type your command…',
  disabled,
}) => {
  const [value, setValue] = useState('');

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const t = value.trim();
    if (!t || disabled) return;
    onSubmit(t);
    setValue('');
  };

  return (
    <form onSubmit={submit} className="flex items-center gap-2">
      <input
        className="flex-1 bg-black border border-zinc-800 rounded-lg px-3 py-2 text-sm text-zinc-200"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={placeholder}
        disabled={disabled}
      />
      <button
        type="submit"
        className="px-3 py-2 bg-emerald-600 text-black text-sm rounded-lg hover:bg-emerald-500"
        disabled={disabled}
      >
        Send
      </button>
    </form>
  );
};

export default VoiceInput;
