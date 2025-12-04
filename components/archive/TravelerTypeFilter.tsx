// components/archive/TravelerTypeFilter.tsx
'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  User,
  Users,
  UserPlus,
  UserCheck,
  Baby,
  PawPrint,
} from 'lucide-react';

interface TravelerTypeFilterProps {
  options: string[];
}

const travelerIcons: Record<string, JSX.Element> = {
  Solo: <User className="h-5 w-5" />,
  Couples: <UserPlus className="h-5 w-5" />,
  Friends: <Users className="h-5 w-5" />,
  Families: <Baby className="h-5 w-5" />,
  Groups: <Users className="h-5 w-5" />,
  Pets: <PawPrint className="h-5 w-5" />,
  Business: <UserCheck className="h-5 w-5" />,
  Luxury: <UserCheck className="h-5 w-5" />,
  Budget: <UserCheck className="h-5 w-5" />,
};

export default function TravelerTypeFilter({
  options,
}: TravelerTypeFilterProps) {
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);

  const toggleType = (type: string) => {
    setSelectedTypes((prev: string[]) =>
      prev.includes(type)
        ? prev.filter((t: string) => t !== type)
        : [...prev, type],
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {options.map(type => (
          <Button
            key={type}
            variant={selectedTypes.includes(type) ? 'default' : 'outline'}
            size="sm"
            className="flex items-center gap-2"
            onClick={() => toggleType(type)}
          >
            {travelerIcons[type] || <User className="h-5 w-5" />}
            {type}
          </Button>
        ))}
      </div>

      <div className="pt-4">
        <h4 className="mb-2 text-sm font-medium text-gray-700">
          Traveler Preferences
        </h4>
        <div className="space-y-3">
          <div className="flex items-center">
            <input
              type="checkbox"
              id="accessible"
              className="h-4 w-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
            />
            <label htmlFor="accessible" className="ml-3 text-sm text-gray-700">
              Accessible travel options
            </label>
          </div>
          <div className="flex items-center">
            <input
              type="checkbox"
              id="senior"
              className="h-4 w-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
            />
            <label htmlFor="senior" className="ml-3 text-sm text-gray-700">
              Senior-friendly
            </label>
          </div>
          <div className="flex items-center">
            <input
              type="checkbox"
              id="lgbtq"
              className="h-4 w-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
            />
            <label htmlFor="lgbtq" className="ml-3 text-sm text-gray-700">
              LGBTQ+ friendly
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}
