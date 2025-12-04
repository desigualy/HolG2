import React, { useState, FormEvent, ChangeEvent } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';

export interface OraclePromptInputProps {
  disabled?: boolean;
  onSubmit: (question: string) => void;
}

export const OraclePromptInput: React.FC<OraclePromptInputProps> = ({
  disabled,
  onSubmit,
}) => {
  const [value, setValue] = useState('');

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = value.trim();
    if (!trimmed || disabled) return;
    onSubmit(trimmed);
    setValue('');
  };

  const handleChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    setValue(e.target.value);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-2">
      <Textarea
        value={value}
        onChange={handleChange}
        disabled={disabled}
        rows={3}
        placeholder="Ask Oracle a precise, honest question. She will answer the question you ask, not the one you meant."
        className="bg-black border-zinc-800 text-sm"
      />
      <div className="flex items-center justify-between gap-2 text-[11px]">
        <p className="text-zinc-500">
          Avoid multi-part questions; one clear intent per invocation.
        </p>
        <Button
          type="submit"
          size="sm"
          disabled={disabled || !value.trim()}
        >
          Ask Oracle
        </Button>
      </div>
    </form>
  );
};

export default OraclePromptInput;
