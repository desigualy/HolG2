'use client';

import * as React from 'react';
import { DayPicker } from 'react-day-picker';
import { cn } from '@/lib/utils/cn';

export type CalendarMode = 'single' | 'multiple' | 'range';

export interface CalendarProps extends React.ComponentProps<typeof DayPicker> {
  className?: string;
}

/**
 * Calendar
 *
 * Thin wrapper around react-day-picker with project-standard styles.
 */
export function Calendar({ className, ...props }: CalendarProps) {
  return (
    <DayPicker
      className={cn('p-2 text-sm', className)}
      classNames={{
        months: 'flex flex-col sm:flex-row space-y-4 sm:space-x-4 sm:space-y-0',
        month: 'space-y-4',
        caption: 'flex justify-center pt-1 relative items-center',
        caption_label: 'text-sm font-medium',
        nav: 'space-x-1 flex items-center',
        nav_button:
          'h-7 w-7 bg-transparent p-0 opacity-70 hover:opacity-100',
        nav_button_previous: 'absolute left-1',
        nav_button_next: 'absolute right-1',
        table: 'w-full border-collapse space-y-1',
        head_row: 'flex',
        head_cell:
          'text-slate-500 rounded-md w-9 font-normal text-[0.8rem]',
        row: 'flex w-full mt-1',
        cell:
          'relative p-0 text-center text-sm focus-within:relative focus-within:z-20',
        day: cn(
          'h-9 w-9 p-0 font-normal aria-selected:opacity-100',
          'hover:bg-accent hover:text-accent-foreground rounded-md'
        ),
        day_today:
          'bg-accent text-accent-foreground font-semibold border border-accent/80',
        day_selected:
          'bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground',
        day_outside:
          'text-slate-400 opacity-60 aria-selected:bg-accent/50',
        day_disabled: 'text-slate-300 opacity-50',
        day_range_middle:
          'aria-selected:bg-accent aria-selected:text-accent-foreground',
        day_hidden: 'invisible',
      }}
      {...props}
    />
  );
}

export default Calendar;
