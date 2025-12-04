// components/admin/LogsFilters.tsx
'use client';

import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface LogsFiltersProps {
  currentLevel: string;
  searchQuery: string;
}

export default function LogsFilters({
  currentLevel,
  searchQuery: initialSearch,
}: LogsFiltersProps) {
  const router = useRouter();
  const [search, setSearch] = useState(initialSearch);
  const [level, setLevel] = useState(currentLevel);

  useEffect(() => {
    setSearch(initialSearch);
  }, [initialSearch]);

  const applyFilters = () => {
    const params = new URLSearchParams();

    if (level && level !== 'all') params.set('level', level);
    if (search) params.set('search', search);

    router.push(`/admin/logs?${params.toString()}`);
  };

  const clearFilters = () => {
    setLevel('all');
    setSearch('');
    router.push('/admin/logs');
  };

  return (
    <div className="flex flex-col sm:flex-row gap-4 items-end">
      <div className="w-full sm:w-64">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Search
        </label>
        <Input
          type="text"
          placeholder="Search logs..."
          value={search}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
            setSearch(e.target.value)
          }
          onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
            if (e.key === 'Enter') applyFilters();
          }}
        />
      </div>

      <div className="w-full sm:w-48">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Log Level
        </label>
        <Select
          value={level}
          onValueChange={(value: string) => setLevel(value)}
        >
          <SelectTrigger>
            <SelectValue placeholder="All Levels" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Levels</SelectItem>
            <SelectItem value="debug">Debug</SelectItem>
            <SelectItem value="info">Info</SelectItem>
            <SelectItem value="warn">Warning</SelectItem>
            <SelectItem value="error">Error</SelectItem>
            <SelectItem value="critical">Critical</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex space-x-2">
        <Button onClick={applyFilters} variant="default">
          Apply Filters
        </Button>
        <Button onClick={clearFilters} variant="outline">
          Clear
        </Button>
      </div>
    </div>
  );
}
