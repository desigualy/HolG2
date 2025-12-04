import React from 'react';

export interface BlogFilterPanelProps {
  categories: string[];
  selectedCategory?: string;
  onChangeCategory?: (value: string | undefined) => void;
}

const BlogFilterPanel: React.FC<BlogFilterPanelProps> = ({
  categories,
  selectedCategory,
  onChangeCategory,
}) => {
  function handleChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const v = e.target.value || undefined;
    onChangeCategory?.(v);
  }

  return (
    <div className="flex items-center gap-2 text-xs text-zinc-100">
      <span className="text-[11px] text-zinc-400">Filter</span>
      <select
        value={selectedCategory || ''}
        onChange={handleChange}
        className="rounded-md border border-zinc-700 bg-black px-2 py-1 text-xs"
      >
        <option value="">All topics</option>
        {categories.map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </select>
    </div>
  );
};

export default BlogFilterPanel;
