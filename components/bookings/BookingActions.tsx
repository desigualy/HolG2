// components/bookings/BookingActions.tsx
'use client';

import React, { useState } from 'react';
import EmotionalCard from '../ui/EmotionalCard';

// Local booking shape for this component – avoids using a value as a type
type BookingActionsBooking = {
  id: string;
  status: 'confirmed' | 'cancelled' | string;
  documentsReadyAt?: string | Date | null;
  currency: string;
  totalPrice: number;
};

interface BookingActionsProps {
  booking: BookingActionsBooking;
  palette: {
    primary: string;
    background: string;
  };
  onCancel: () => void;
  onDownload: () => void;
}

export const BookingActions: React.FC<BookingActionsProps> = ({
  booking,
  palette,
  onCancel,
  onDownload,
}) => {
  const [isCancelling, setIsCancelling] = useState(false);
  const [cancellationError, setCancellationError] = useState<string | null>(
    null,
  );

  const handleCancellation = async () => {
    if (
      !window.confirm(
        'Are you sure you want to cancel this sanctuary journey?',
      )
    )
      return;

    try {
      setIsCancelling(true);
      setCancellationError(null);

      // Cancellation API call
      const response = await fetch(`/api/bookings/${booking.id}/cancel`, {
        method: 'POST',
      });

      if (!response.ok) throw new Error('Cancellation failed');

      onCancel();
    } catch (err) {
      setCancellationError('Could not cancel sanctuary journey');
    } finally {
      setIsCancelling(false);
    }
  };

  return (
    <EmotionalCard className="w-full">
      <h3 className="mb-4 text-lg font-calm">Sanctuary Actions</h3>

      <div className="space-y-3">
        <button
          id="download-button"
          onClick={onDownload}
          className="flex w-full items-center justify-center rounded-lg px-4 py-3 font-medium"
          style={{
            backgroundColor: `${palette.primary}10`,
            color: palette.primary,
          }}
          disabled={!booking.documentsReadyAt}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="mr-2 h-5 w-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
            />
          </svg>
          Download Itinerary
        </button>

        {booking.status === 'confirmed' && (
          <button
            id="cancel-button"
            onClick={handleCancellation}
            disabled={isCancelling}
            className={`flex w-full items-center justify-center rounded-lg px-4 py-3 font-medium ${
              isCancelling ? 'opacity-70' : ''
            }`}
            style={{
              backgroundColor: `${palette.primary}10`,
              color: palette.primary,
            }}
          >
            {isCancelling ? (
              <>
                <svg
                  className="-ml-1 mr-2 h-4 w-4 animate-spin text-current"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
                </svg>
                Cancelling Sanctuary...
              </>
            ) : (
              <>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="mr-2 h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
                Cancel Sanctuary Journey
              </>
            )}
          </button>
        )}

        {cancellationError && (
          <div
            className="mt-2 rounded p-3 text-center text-sm"
            style={{ backgroundColor: `${palette.primary}20` }}
          >
            {cancellationError}
          </div>
        )}

        {booking.status === 'cancelled' && (
          <div
            className="rounded p-3 text-center text-sm"
            style={{ backgroundColor: `${palette.primary}20` }}
          >
            <p className="font-medium">Sanctuary Cancelled</p>
            <p className="mt-1">
              Refund of {booking.currency}{' '}
              {Math.round(booking.totalPrice * 0.8).toLocaleString()} will be
              processed in 5–10 days
            </p>
          </div>
        )}
      </div>
    </EmotionalCard>
  );
};

export default BookingActions;
