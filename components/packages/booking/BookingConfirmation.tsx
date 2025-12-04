// components/packages/booking/BookingConfirmation.tsx
import type { ComponentType } from 'react';
import { EmotionalCard as RawEmotionalCard, CalmSection } from '@/components/ui';
import { useRouter } from 'next/navigation';

interface BookingConfirmationProps {
  bookingData: any;
  palette: {
    primary: string;
    background: string;
  };
  resonanceLevel: number;
  onNewBooking: () => void;
}

// Relax EmotionalCard typing locally so we can pass `resonance`
const EmotionalCard = RawEmotionalCard as ComponentType<any>;

export const BookingConfirmation = ({
  bookingData,
  palette,
  resonanceLevel,
  onNewBooking
}: BookingConfirmationProps) => {
  const router = useRouter();
  const packageData = bookingData.package;

  return (
    <div className="space-y-6">
      <EmotionalCard resonance={resonanceLevel} className="text-center py-10">
        <div
          className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6"
          style={{ backgroundColor: palette.primary }}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-10 w-10 text-white"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M5 13l4 4L19 7"
            />
          </svg>
        </div>

        <h2 className="text-2xl font-calm mb-3">Sanctuary Protected</h2>
        <p className="mb-6 max-w-md mx-auto">
          Your journey to {packageData.destination} is now secured. We&apos;ve
          sent confirmation to your email.
        </p>

        <div
          className="inline-block px-4 py-2 rounded-full text-sm"
          style={{
            backgroundColor: `${palette.primary}20`,
            color: palette.primary
          }}
        >
          Confirmation: {bookingData.confirmation.code}
        </div>
      </EmotionalCard>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <EmotionalCard resonance={resonanceLevel}>
          <h3 className="font-medium mb-3">Journey Details</h3>
          <ul className="space-y-2 text-sm">
            <li className="flex justify-between">
              <span>Destination</span>
              <span>{packageData.destination}</span>
            </li>
            <li className="flex justify-between">
              <span>Travelers</span>
              <span>{bookingData.travelers}</span>
            </li>
            <li className="flex justify-between">
              <span>Total</span>
              <span className="font-medium">
                {packageData.price.currency}{' '}
                {bookingData.totalPrice.toLocaleString()}
              </span>
            </li>
          </ul>
        </EmotionalCard>

        <EmotionalCard resonance={resonanceLevel}>
          <h3 className="font-medium mb-3">Next Steps</h3>
          <ol className="space-y-3 text-sm">
            <li className="flex">
              <span
                className="w-6 h-6 rounded-full flex items-center justify-center mr-3"
                style={{ backgroundColor: `${palette.primary}20` }}
              >
                1
              </span>
              <span>Check your email for booking details</span>
            </li>
            <li className="flex">
              <span
                className="w-6 h-6 rounded-full flex items-center justify-center mr-3"
                style={{ backgroundColor: `${palette.primary}20` }}
              >
                2
              </span>
              <span>Download our travel companion app</span>
            </li>
            <li className="flex">
              <span
                className="w-6 h-6 rounded-full flex items-center justify-center mr-3"
                style={{ backgroundColor: `${palette.primary}20` }}
              >
                3
              </span>
              <span>Prepare for your journey 2 weeks before</span>
            </li>
          </ol>
        </EmotionalCard>

        <EmotionalCard resonance={resonanceLevel}>
          <h3 className="font-medium mb-3">Your Travelers</h3>
          <ul className="space-y-2 text-sm">
            {bookingData.travelerInfo
              .slice(0, bookingData.travelers)
              .map((traveler: any, index: number) => (
                <li key={index} className="flex justify-between">
                  <span>Traveler {index + 1}</span>
                  <span>{traveler.name}</span>
                </li>
              ))}
          </ul>
        </EmotionalCard>
      </div>

      <div className="flex flex-wrap gap-3 justify-center pt-6">
        <button
          onClick={() => router.push('/profile/bookings')}
          className="px-5 py-3 rounded-lg font-medium"
          style={{
            backgroundColor: palette.primary,
            color: palette.background
          }}
        >
          View Bookings
        </button>

        <button
          onClick={onNewBooking}
          className="px-5 py-3 rounded-lg border font-medium"
          style={{
            borderColor: palette.primary,
            color: palette.primary
          }}
        >
          Book Another Sanctuary
        </button>
      </div>
    </div>
  );
};

export default BookingConfirmation;
