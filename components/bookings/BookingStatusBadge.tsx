import React from 'react';

export type BookingStatus = 'pending' | 'confirmed' | 'cancelled';

export interface BookingStatusBadgeProps {
  status: BookingStatus;
}

const classByStatus: Record<BookingStatus, string> = {
  pending: 'bg-amber-900/60 border-amber-600 text-amber-100',
  confirmed: 'bg-emerald-900/60 border-emerald-600 text-emerald-100',
  cancelled: 'bg-red-900/70 border-red-700 text-red-100',
};

const BookingStatusBadge: React.FC<BookingStatusBadgeProps> = ({ status }) => {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] uppercase tracking-wide ${classByStatus[status]}`}
    >
      {status}
    </span>
  );
};

export default BookingStatusBadge;
