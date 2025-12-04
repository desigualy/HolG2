// components/admin/users/UserSearchBar.tsx
'use client';

import { useRouter } from 'next/navigation';
import { useDebouncedCallback } from 'use-debounce';
import { Input } from '@/components/ui/input';
import { SearchIcon } from 'lucide-react';
import { useEffect, useState, type ChangeEvent } from 'react';

interface UserSearchBarProps {
  initialQuery?: string;
}

export default function UserSearchBar({ initialQuery = '' }: UserSearchBarProps) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);

  const debouncedSearch = useDebouncedCallback((value: string) => {
    const params = new URLSearchParams(window.location.search);

    if (value) {
      params.set('q', value);
      params.delete('page');
    } else {
      params.delete('q');
    }

    router.push(`/admin/users?${params.toString()}`);
  }, 300);

  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setQuery(value);
    debouncedSearch(value);
  };

  return (
    <div className="relative">
      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
        <SearchIcon className="h-5 w-5 text-gray-400" />
      </div>
      <Input
        type="text"
        placeholder="Search users by name, email, or ID..."
        className="pl-10"
        value={query}
        onChange={handleChange}
      />
    </div>
  );
}
