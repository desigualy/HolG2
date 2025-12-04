// app/Profile/bookings/cancel/[bookingId]/CancellationForm.tsx
'use client';

import { useState } from 'react';
import { useFormState, useFormStatus } from 'react-dom';
import { cancelBooking } from '../actions';
import { Button } from '@/components/ui/button';
import VoiceRecognition from '@/components/voice/VoiceRecognition';
import EmotionalCard from '@/components/ui/EmotionalCard';
import { useDyslexiaFont } from '@/hooks/accessibility/useDyslexiaFont';
import { useCognitiveLoad } from '@/hooks/cognitive/useCognitiveLoad';
import { applyToneSofteners } from '@/lib/emotional/tone';

// Loosen typing at the component boundary to avoid prop drift issues
const EmotionalCardAny = EmotionalCard as any;
const VoiceRecognitionAny = VoiceRecognition as any;

const INITIAL_STATE = {
  success: false,
  message: '',
  emotionalLevel: 'neutral',
};

// Narrow, local props so we don't depend on Booking/User type exports
type CancellationFormProps = {
  booking: {
    id: string;
    destination: string;
    startDate: string | Date;
    cancellationFee: number;
    refundAmount?: number;
    totalCost: number;
  };
  user: {
    id: string;
    email: string;
  };
  resonanceScore: number;
};

function SubmitButton({ disabled }: { disabled: boolean }) {
  const { pending } = useFormStatus();
  return (
    <Button
      type="submit"
      aria-disabled={pending || disabled}
      className={`bg-soft-warning hover:bg-gentle-orange transition-colors ${
        pending ? 'opacity-70' : ''
      }`}
    >
      {pending ? 'Processing...' : 'Confirm Cancellation'}
    </Button>
  );
}

export default function CancellationForm({
  booking,
  user,
  resonanceScore,
}: CancellationFormProps) {
  const [state, formAction] = useFormState(cancelBooking, INITIAL_STATE);
  const [confirmation, setConfirmation] = useState('');
  const { isDyslexic } = useDyslexiaFont() as any;
  const { cognitiveLoad } = useCognitiveLoad() as any;

  // Emotional tone adjustments – use applyToneSofteners
  const cancellationMessage = applyToneSofteners(
    `Cancelling your trip to ${booking.destination} from ${new Date(
      booking.startDate,
    ).toLocaleDateString()} may incur fees. Are you certain?`,
    cognitiveLoad,
  );

  const handleVoiceResult = (transcript: string) => {
    setConfirmation(transcript);
  };

  const confirmationRequired = 'I wish to cancel my booking';
  const isConfirmed = confirmation.includes(confirmationRequired);
  const cancellationDisabled = !isConfirmed || state.success;

  return (
    <form action={formAction} className="mt-8 space-y-6">
      <input type="hidden" name="bookingId" value={booking.id} />
      <input type="hidden" name="userId" value={user.id} />

      <EmotionalCardAny>
        <p className="mb-4">{cancellationMessage}</p>

        {booking.cancellationFee > 0 && (
          <div className="bg-soft-warning-bg p-4 rounded-lg mb-4">
            <p className="font-medium">
              Cancellation fee: ${booking.cancellationFee}
            </p>
            {(booking.refundAmount ?? 0) > 0 && (
              <p>
                Refund amount: $
                {booking.totalCost - booking.cancellationFee}
              </p>
            )}
          </div>
        )}

        <div className="space-y-3">
          <label htmlFor="confirmation" className="block text-soft-gray">
            To confirm cancellation, please say or type:
            <br />
            <span className="font-medium text-gentle-dark">
              "{confirmationRequired}"
            </span>
          </label>

          <div className="flex gap-2">
            <input
              type="text"
              id="confirmation"
              name="confirmation"
              value={confirmation}
              onChange={(e) => setConfirmation(e.target.value)}
              className={`flex-1 p-3 border rounded-lg ${
                isDyslexic ? 'font-dyslexia' : 'font-sans'
              }`}
              placeholder="Speak or type the phrase..."
              aria-describedby="confirmationHelp"
            />

            {/* Cast VoiceRecognition to any to allow props without fighting its TS definition */}
            <VoiceRecognitionAny
              resonance={resonanceScore}
              onVoiceCommand={handleVoiceResult}
              offlineMode={false}
            />
          </div>
        </div>
      </EmotionalCardAny>

      <div className="flex flex-col sm:flex-row gap-4 items-center">
        <SubmitButton disabled={cancellationDisabled} />

        {!isConfirmed && (
          <p className="text-soft-warning">
            Please confirm by speaking or typing the exact phrase
          </p>
        )}
      </div>

      {state.message && (
        <div
          className={`p-4 rounded-lg mt-4 ${
            state.success
              ? 'bg-soft-success-bg text-soft-success'
              : 'bg-soft-error-bg text-soft-error'
          }`}
        >
          {state.message}
        </div>
      )}

      {state.success && (
        <div className="mt-6 text-center">
          <p className="text-lg text-soft-success">
            Your booking has been cancelled successfully
          </p>
          <p className="mt-2">We&apos;ve sent a confirmation to {user.email}</p>
        </div>
      )}
    </form>
  );
}
