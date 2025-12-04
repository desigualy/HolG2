'use client';

import React from 'react';

export interface BookingPreviewData {
  id: string;
  destination: string;
  startDate: string;
  endDate: string;
  status: 'upcoming' | 'completed' | 'cancelled';
  primaryTraveler?: string;
}

interface BookingPreviewProps {
  booking: BookingPreviewData | null;
  onOpenDetails?: (id: string) => void;
}

const BookingPreview: React.FC<BookingPreviewProps> = ({
  booking,
  onOpenDetails,
}) => {
  if (!booking) {
    return (
      <div className="rounded-lg border border-dashed border-gray-300 p-4 text-sm text-gray-500">
        No active bookings. Once you plan your next trip, a quick snapshot will
        appear here.
      </div>
    );
  }

  const { id, destination, startDate, endDate, status, primaryTraveler } =
    booking;

  const statusColor: Record<typeof status, string> = {
    upcoming: 'bg-emerald-50 text-emerald-700',
    completed: 'bg-gray-100 text-gray-700',
    cancelled: 'bg-red-50 text-red-700',
  };

  return (
    <button
      type="button"
      onClick={() => onOpenDetails && onOpenDetails(id)}
      className="flex w-full flex-col rounded-lg border bg-white p-4 text-left shadow-sm hover:border-indigo-400 hover:shadow-md"
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-wide text-gray-400">
            Next trip
          </p>
          <p className="text-sm font-semibold text-gray-900">
            {destination}
          </p>
        </div>
        <span
          className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium ${statusColor[status]}`}
        >
          {status}
        </span>
      </div>
      <p className="mt-2 text-xs text-gray-600">
        {new Date(startDate).toLocaleDateString()} –{' '}
        {new Date(endDate).toLocaleDateString()}
      </p>
      {primaryTraveler && (
        <p className="mt-1 text-xs text-gray-500">
          For <span className="font-medium">{primaryTraveler}</span>
        </p>
      )}
    </button>
  );
};

export default BookingPreview;