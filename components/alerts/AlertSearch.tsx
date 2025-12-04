// components/alerts/AlertSearch.tsx
'use client';

import { Input } from '@/components/ui/input';
import { SearchIcon } from 'lucide-react';
import { useEffect, useState, type ChangeEvent } from 'react';
import { useDebouncedCallback } from 'use-debounce';

interface AlertSearchProps {
  onSearch: (query: string) => void;
}

export default function AlertSearch({ onSearch }: AlertSearchProps) {
  const [query, setQuery] = useState('');
  
  const debouncedSearch = useDebouncedCallback((value: string) => {
    onSearch(value);
  }, 300);

  useEffect(() => {
    debouncedSearch(query);
    return () => debouncedSearch.cancel();
  }, [query, debouncedSearch]);

  return (
    <div className="relative">
      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
        <SearchIcon className="h-5 w-5 text-gray-400" />
      </div>
      <Input
        type="text"
        placeholder="Search alerts by title, description, or location..."
        className="pl-10 text-lg py-6 rounded-xl border border-gray-300 focus:border-emerald-400"
        value={query}
        onChange={(e: ChangeEvent<HTMLInputElement>) => setQuery(e.target.value)}
      />
    </div>
  );
}
