// components/ui/SortableHeader.tsx
import Link from 'next/link';
import { ArrowDown, ArrowUp } from 'lucide-react';

function SortableHeader({ 
  column, 
  currentSort, 
  sortOrder, 
  children,
  className 
}: { 
  column: string; 
  currentSort?: string; 
  sortOrder?: 'asc' | 'desc'; 
  children: React.ReactNode;
  className: string;
}) {
  const isActive = currentSort === column;
  const newOrder = isActive && sortOrder === 'asc' ? 'desc' : 'asc';
  
  return (
    <th className={className}>
      <Link 
        href={`?sort=${column}&order=${newOrder}`}
        className="flex items-center space-x-1"
      >
        <span>{children}</span>
        {isActive && (
          <span>
            {sortOrder === 'asc' ? <ArrowUp size={14} /> : <ArrowDown size={14} />}
          </span>
        )}
      </Link>
    </th>
  );
}

export default SortableHeader;