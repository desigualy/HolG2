// components/packages/VoiceBookButton.tsx
'use client';

import { useEffect, useState } from 'react';

interface VoicePackage {
  id: string;
  destination?: string;
}

interface VoiceBookButtonProps {
  packageData: VoicePackage;
  palette?: {
    primary: string;
    background: string;
  };
}

type VoiceStatus = 'idle' | 'confirming' | 'booking' | 'success' | 'error';

const DEFAULT_PALETTE = {
  primary: '#22c55e', // emerald-500
  background: '#020617', // slate-950
};

export const VoiceBookButton: React.FC<VoiceBookButtonProps> = ({
  packageData,
  palette = DEFAULT_PALETTE,
}) => {
  const [status, setStatus] = useState<VoiceStatus>('idle');
  const [isBooking, setIsBooking] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Auto-reset after success/error so the button is reusable.
  useEffect(() => {
    if (status === 'success' || status === 'error') {
      const timer = setTimeout(() => {
        setStatus('idle');
        setErrorMessage(null);
      }, 8000);

      return () => clearTimeout(timer);
    }

    return undefined;
  }, [status]);

  const initiateBooking = async () => {
    setIsBooking(true);
    setErrorMessage(null);

    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          packageId: packageData.id,
          travelers: 1,
        }),
      });

      if (!response.ok) {
        throw new Error(`Booking failed with status ${response.status}`);
      }

      setStatus('success');
    } catch (err: any) {
      console.error('Booking error:', err);
      setErrorMessage(
        err?.message || 'Something went wrong while creating your booking.',
      );
      setStatus('error');
    } finally {
      setIsBooking(false);
    }
  };

  const handleClick = () => {
    if (status === 'idle') {
      setStatus('confirming');
      return;
    }

    if (status === 'confirming') {
      setStatus('booking');
      void initiateBooking();
    }
  };

  const labelDestination =
    packageData.destination && packageData.destination.trim().length > 0
      ? packageData.destination
      : 'this trip';

  const baseButtonClasses =
    'w-full rounded-lg px-6 py-3 text-sm font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-slate-950 disabled:cursor-not-allowed disabled:opacity-60';

  let buttonLabel: string;
  let helperText: string | null = null;

  switch (status) {
    case 'idle':
      buttonLabel = `Book ${labelDestination} with your voice`;
      helperText =
        'First tap: arm the button. Second tap: confirm and send a secure booking request.';
      break;
    case 'confirming':
      buttonLabel = 'Tap again to confirm voice booking';
      helperText = `We’ll reserve ${labelDestination} using your stored details.`;
      break;
    case 'booking':
      buttonLabel = 'Creating your booking…';
      helperText = 'Talking to our booking engine. This usually takes a moment.';
      break;
    case 'success':
      buttonLabel = 'Booking confirmed';
      helperText = 'You can review full details in your Profile → Bookings.';
      break;
    case 'error':
      buttonLabel = 'Booking failed – try again';
      helperText = errorMessage;
      break;
    default:
      buttonLabel = 'Book with your voice';
  }

  return (
    <div className="space-y-2 text-center">
      <button
        type="button"
        onClick={handleClick}
        disabled={isBooking || status === 'success'}
        className={baseButtonClasses}
        style={{
          backgroundColor: palette.primary,
          color: palette.background,
        }}
      >
        {buttonLabel}
      </button>

      {helperText && (
        <p className="text-xs text-slate-300">{helperText}</p>
      )}

      {!helperText && status === 'idle' && (
        <p className="text-[0.7rem] text-slate-500">
          Voice-first bookings honour your saved traveller profile and
          safety preferences.
        </p>
      )}
    </div>
  );
};

export default VoiceBookButton;
