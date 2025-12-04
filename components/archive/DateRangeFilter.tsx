// components/archive/DateRangeFilter.tsx
'use client';

import { useState } from 'react';
import { Calendar } from '@/components/ui/calendar';
import { Button } from '@/components/ui/button';
import { CalendarIcon } from 'lucide-react';
import { format } from 'date-fns';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { cn } from '@/lib/utils';

type DateRange = {
  from?: Date;
  to?: Date;
};

export default function DateRangeFilter() {
  const [dateRange, setDateRange] = useState<DateRange>({});
  const [flexibleDates, setFlexibleDates] = useState(true);

  const handleDateSelect = (date: Date | undefined) => {
    if (!date) return;

    if (!dateRange.from) {
      setDateRange({ from: date });
    } else if (!dateRange.to && date > dateRange.from) {
      setDateRange({ from: dateRange.from, to: date });
    } else {
      setDateRange({ from: date });
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className={cn(
                'w-full justify-start text-left font-normal',
                !dateRange.from && 'text-gray-400',
              )}
            >
              <CalendarIcon className="mr-2 h-4 w-4" />
              {dateRange.from ? format(dateRange.from, 'PPP') : 'Start date'}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0">
            <Calendar
              mode="single"
              selected={dateRange.from}
              onSelect={handleDateSelect}
              initialFocus
            />
          </PopoverContent>
        </Popover>

        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className={cn(
                'w-full justify-start text-left font-normal',
                !dateRange.to && 'text-gray-400',
              )}
              disabled={!dateRange.from}
            >
              <CalendarIcon className="mr-2 h-4 w-4" />
              {dateRange.to ? format(dateRange.to, 'PPP') : 'End date'}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0">
            <Calendar
              mode="single"
              selected={dateRange.to}
              onSelect={(date: Date | undefined) => {
                if (!date) return;
                setDateRange((prev: DateRange) => ({ ...prev, to: date }));
              }}
              initialFocus
              disabled={{ before: dateRange.from }}
            />
          </PopoverContent>
        </Popover>
      </div>

      <div className="flex items-center">
        <input
          type="checkbox"
          id="flexible-dates"
          className="h-4 w-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
          checked={flexibleDates}
          onChange={e => setFlexibleDates(e.target.checked)}
        />
        <label htmlFor="flexible-dates" className="ml-3 text-sm text-gray-700">
          My dates are flexible (±3 days)
        </label>
      </div>

      <div className="pt-4">
        <h4 className="mb-2 text-sm font-medium text-gray-700">
          Travel Seasons
        </h4>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm">
            Any Season
          </Button>
          <Button variant="outline" size="sm">
            Spring
          </Button>
          <Button variant="outline" size="sm">
            Summer
          </Button>
          <Button variant="outline" size="sm">
            Fall
          </Button>
          <Button variant="outline" size="sm">
            Winter
          </Button>
          <Button variant="outline" size="sm">
            Holidays
          </Button>
        </div>
      </div>
    </div>
  );
}
