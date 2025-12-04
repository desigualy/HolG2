// app/Profile/bookings/index/BookingFilters.tsx
'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { useDyslexiaFont } from '@/hooks/accessibility/useDyslexiaFont';
import { useCognitiveLoad } from '@/hooks/cognitive/useCognitiveLoad';
import * as tone from '@/lib/emotional/tone';

const STATUS_FILTERS = [
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
];

export default function BookingFilters({ activeStatus }: { activeStatus: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { isDyslexic } = useDyslexiaFont();
  const { cognitiveLoad } = useCognitiveLoad();

  const handleFilterChange = (status: string) => {
    const params = new URLSearchParams(searchParams);
    params.set('status', status);
    router.replace(`${pathname}?${params.toString()}`);
  };

  // Apply tone softening based on cognitive load, but stay resilient to signature changes
  const getFilterLabel = (label: string) => {
    const fn = (tone as any).applyToneSofteners;
    if (typeof fn === 'function') {
      try {
        return fn(label, { cognitiveLoad });
      } catch {
        return label;
      }
    }
    return label;
  };

  return (
    <div
      className={`flex flex-wrap gap-2 ${
        cognitiveLoad > 70 ? 'flex-col' : ''
      }`}
    >
      {STATUS_FILTERS.map((filter) => (
        <Button
          key={filter.value}
          size="sm"
          variant={activeStatus === filter.value ? 'default' : 'outline'}
          onClick={() => handleFilterChange(filter.value)}
          className={`${
            isDyslexic ? 'font-dyslexia' : 'font-sans'
          } transition-colors`}
        >
          {getFilterLabel(filter.label)}
        </Button>
      ))}
    </div>
  );
}
