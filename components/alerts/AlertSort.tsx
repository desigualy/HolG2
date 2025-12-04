// components/alerts/AlertSort.tsx
'use client';

import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ArrowDownAZ, AlertTriangle } from 'lucide-react';

interface AlertSortProps {
  onSortChange: (option: 'newest' | 'severity') => void;
  currentSort: 'newest' | 'severity';
}

export default function AlertSort({ onSortChange, currentSort }: AlertSortProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" className="border-gray-300">
          {currentSort === 'newest' ? (
            <>
              <ArrowDownAZ className="mr-2 h-4 w-4" />
              Newest First
            </>
          ) : (
            <>
              <AlertTriangle className="mr-2 h-4 w-4" />
              Highest Severity
            </>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem onClick={() => onSortChange('newest')}>
          <ArrowDownAZ className="mr-2 h-4 w-4" />
          Newest First
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => onSortChange('severity')}>
          <AlertTriangle className="mr-2 h-4 w-4" />
          Highest Severity
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}