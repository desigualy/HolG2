import React, { useState } from 'react';

export interface StoryFormValues {
  title: string;
  url: string;
  notes: string;
}

export interface StoryFormProps {
  initial?: Partial<StoryFormValues>;
  onSubmit?: (values: StoryFormValues) => Promise<void> | void;
}

const StoryForm: React.FC<StoryFormProps> = ({ initial, onSubmit }) => {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [url, setUrl] = useState(initial?.url ?? '');
  const [notes, setNotes] = useState(initial?.notes ?? '');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const payload: StoryFormValues = { title, url, notes };
    await onSubmit?.(payload);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3 text-xs text-zinc-100">
      <div className="space-y-1">
        <label className="block text-[11px] text-zinc-400">Title</label>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full rounded-md border border-zinc-700 bg-black px-2 py-1 text-xs outline-none focus:border-emerald-500"
        />
      </div>
      <div className="space-y-1">
        <label className="block text-[11px] text-zinc-400">URL</label>
        <input
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          className="w-full rounded-md border border-zinc-700 bg-black px-2 py-1 text-xs outline-none focus:border-emerald-500"
        />
      </div>
      <div className="space-y-1">
        <label className="block text-[11px] text-zinc-400">Notes</label>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className="h-24 w-full resize-none rounded-md border border-zinc-700 bg-black px-2 py-1 text-xs outline-none focus:border-emerald-500"
        />
      </div>
      <button
        type="submit"
        className="inline-flex items-center justify-center rounded-md bg-emerald-600 px-3 py-1.5 text-[11px] font-semibold text-black hover:bg-emerald-500"
      >
        Save story
      </button>
    </form>
  );
};

export default StoryForm;
