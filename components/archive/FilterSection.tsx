// components/archive/FilterSection.tsx
import { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { ChevronDown, ChevronUp } from 'lucide-react';

interface FilterSectionProps {
  title: string;
  children: ReactNode;
  isOpen: boolean;
  onToggle: () => void;
}

export default function FilterSection({ 
  title, 
  children, 
  isOpen, 
  onToggle 
}: FilterSectionProps) {
  return (
    <div className="mb-6 border-b border-gray-200 pb-6">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
        <Button 
          variant="ghost" 
          size="icon"
          onClick={onToggle}
          className="text-gray-500 hover:bg-gray-100"
        >
          {isOpen ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
        </Button>
      </div>
      
      {isOpen && (
        <div className="pl-1">
          {children}
        </div>
      )}
    </div>
  );
}