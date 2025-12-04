'use client';

import { format, parseISO } from 'date-fns';
import EmotionalCard from '@/components/ui/EmotionalCard';

// Loosen typing at the edge to avoid prop-shape drift issues
const EmotionalCardAny = EmotionalCard as any;

interface Booking {
  destination: string;
  packageName: string;
  resonanceScore?: number;
  startDate: string;
  endDate: string;
  travelers: any[];
  reference: string;
  createdAt: string;
}

interface BookingCardProps {
  booking: Booking;
}

export default function BookingCard({ booking }: BookingCardProps) {
  const resonanceColor = calculateResonanceColor(booking.resonanceScore ?? 75);

  return (
    <EmotionalCardAny className="h-full flex flex-col">
      <div className="flex justify-between items-start mb-3">
        <div>
          <h3 className="font-semibold text-base">{booking.destination}</h3>
          <p className="text-xs opacity-70">{booking.packageName}</p>
        </div>
        <span
          className="px-2 py-1 rounded-full text-[11px]"
          style={{ backgroundColor: resonanceColor }}
        >
          {booking.resonanceScore ?? 75}% calm match
        </span>
      </div>

      <p className="text-xs opacity-80 mb-2">
        Start:{' '}
        {format(parseISO(booking.startDate), 'MMM dd, yyyy')} -{' '}
        {format(parseISO(booking.endDate), 'MMM dd, yyyy')}
      </p>

      <p className="text-xs opacity-70 mb-4">
        Travelers: {booking.travelers.length} · Ref: {booking.reference}
      </p>

      <div className="mt-auto flex justify-between items-center text-xs opacity-70">
        <span>Booked via HolidayGo2</span>
        <span>{format(parseISO(booking.createdAt), 'MMM dd, yyyy')}</span>
      </div>
    </EmotionalCardAny>
  );
}

function calculateResonanceColor(score: number): string {
  if (score >= 80) return 'rgba(16, 185, 129, 0.2)';
  if (score >= 60) return 'rgba(59, 130, 246, 0.2)';
  if (score >= 40) return 'rgba(234, 179, 8, 0.2)';
  return 'rgba(248, 113, 113, 0.2)';
}
