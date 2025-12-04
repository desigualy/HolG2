import React from 'react';
import BookingStatusBadge, { BookingStatus } from './BookingStatusBadge';

export interface BookingSummary {
  id: string;
  title: string;
  status: BookingStatus;
}

export interface BookingsListProps {
  items: BookingSummary[];
}

const BookingsList: React.FC<BookingsListProps> = ({ items }) => {
  if (!items.length) {
    return (
      <p className="text-xs text-zinc-400">
        No bookings found for this account.
      </p>
    );
  }

  return (
    <ul className="space-y-2 text-xs">
      {items.map((b) => (
        <li
          key={b.id}
          className="flex items-center justify-between rounded-lg border border-zinc-800 bg-zinc-950/80 px-3 py-2"
        >
          <span className="text-zinc-100">{b.title}</span>
          <BookingStatusBadge status={b.status} />
        </li>
      ))}
    </ul>
  );
};

export default BookingsList;
