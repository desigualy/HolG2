// components/bookings/BookingTimeline.tsx
'use client';

import React from 'react';
import EmotionalCard from '../ui/EmotionalCard';

type BookingTimelineBooking = {
  bookedAt: string | Date;
  dates: {
    departure: string | Date;
    return: string | Date;
  };
  payment?: {
    date?: string | Date;
  };
  documentsReadyAt?: string | Date;
  flightDetails?: {
    airline: string;
    flightNumber: string;
    departureTime: string;
    departureTerminal?: string;
  };
};

interface BookingTimelineProps {
  booking: BookingTimelineBooking;
  palette: {
    primary: string;
    background: string;
  };
  resonanceLevel: number;
}

// Local date formatter to replace missing formatDate
const formatDisplayDate = (value: string | Date) => {
  const d = typeof value === 'string' ? new Date(value) : value;
  if (Number.isNaN(d.getTime())) return String(value);

  return d.toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

export const BookingTimeline: React.FC<BookingTimelineProps> = ({
  booking,
  palette,
  resonanceLevel,
}) => {
  const now = new Date();
  const departureDate = new Date(booking.dates.departure);
  const returnDate = new Date(booking.dates.return);

  const isBeforeDeparture = now < departureDate;
  const isDuringTrip = now >= departureDate && now <= returnDate;
  const isAfterTrip = now > returnDate;

  const timelineSteps = [
    {
      id: 'booking',
      name: 'Sanctuary Booked',
      date: booking.bookedAt,
      completed: true,
      current: !isBeforeDeparture,
    },
    {
      id: 'payment',
      name: 'Protection Confirmed',
      date: booking.payment?.date || '',
      completed: !!booking.payment,
      current: isBeforeDeparture && !booking.payment,
    },
    {
      id: 'documents',
      name: 'Documents Ready',
      date: booking.documentsReadyAt || '',
      completed: !!booking.documentsReadyAt,
      current: isBeforeDeparture && !booking.documentsReadyAt,
    },
    {
      id: 'departure',
      name: 'Departure',
      date: booking.dates.departure,
      completed: !isBeforeDeparture,
      current: isDuringTrip,
    },
    {
      id: 'return',
      name: 'Return',
      date: booking.dates.return,
      completed: isAfterTrip,
      current: isDuringTrip,
    },
  ].filter(step => !!step.date);

  return (
    <EmotionalCard className="w-full">
      <div className="mb-2 flex items-center justify-between">
        <h3 className="text-lg font-calm">Journey Timeline</h3>
        <div className="text-sm text-soft-gray">
          Trip resonance:{' '}
          <span className="font-semibold">
            {Math.round(Math.min(1, Math.max(0, resonanceLevel)) * 100)}%
          </span>
        </div>
      </div>

      <div className="relative pl-8">
        {/* Vertical line */}
        <div
          className="absolute left-4 top-0 bottom-0 w-0.5"
          style={{ backgroundColor: `${palette.primary}30` }}
        />

        <ul className="space-y-8">
          {timelineSteps.map((step, index) => (
            <li key={step.id} className="relative">
              <div
                className={`absolute left-0 w-8 h-8 rounded-full flex items-center justify-center -translate-x-1/2 ${
                  step.completed ? 'font-medium' : ''
                }`}
                style={{
                  backgroundColor: step.completed
                    ? palette.primary
                    : palette.background,
                  // Don’t rely on palette.text – use a safe contrast
                  color: step.completed ? palette.background : '#111827',
                  border: `2px solid ${palette.primary}`,
                }}
              >
                {index + 1}
              </div>

              <div className="ml-6">
                <div className="flex flex-wrap justify-between gap-2">
                  <h4 className={step.completed ? 'font-medium' : ''}>
                    {step.name}
                  </h4>
                  <div className="text-sm opacity-80">
                    {formatDisplayDate(step.date)}
                  </div>
                </div>

                {step.id === 'departure' && booking.flightDetails && (
                  <div
                    className="mt-2 p-3 rounded-lg text-sm"
                    style={{ backgroundColor: `${palette.primary}10` }}
                  >
                    <div className="font-medium">Flight Details</div>
                    <div className="mt-1">
                      {booking.flightDetails.airline} • Flight{' '}
                      {booking.flightDetails.flightNumber}
                    </div>
                    <div>
                      Depart: {booking.flightDetails.departureTime}
                      {booking.flightDetails.departureTerminal && (
                        <> • Terminal {booking.flightDetails.departureTerminal}</>
                      )}
                    </div>
                  </div>
                )}

                {step.id === 'documents' && !step.completed && (
                  <div
                    className="mt-2 text-sm"
                    style={{ color: palette.primary }}
                  >
                    Documents will be available 2 weeks before departure
                  </div>
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </EmotionalCard>
  );
};

export default BookingTimeline;
