// components/packages/checkout/BookingSummary.tsx
import type { ComponentType } from 'react';
import type { Package } from '@/types/holiday';
import { EmotionalCard as RawEmotionalCard } from '@/components/ui';

interface BookingSummaryProps {
  packageData: Package;
  bookingData: any;
  palette: {
    primary: string;
    background: string;
  };
  resonanceLevel: number;
}

// Loosen EmotionalCard prop typing locally so we can pass `resonance`
const EmotionalCard = RawEmotionalCard as ComponentType<any>;

export const BookingSummary = ({
  packageData,
  bookingData,
  palette,
  resonanceLevel
}: BookingSummaryProps) => {
  const totalPrice = packageData.price.amount * bookingData.travelers;

  return (
    <EmotionalCard resonance={resonanceLevel}>
      <div className="flex flex-wrap justify-between items-start gap-4">
        <div>
          <h2 className="text-xl font-calm">{packageData.destination}</h2>
          <p className="opacity-80 text-sm mt-1">
            {packageData.tags?.join(' • ')}
          </p>
        </div>

        <div
          className="px-4 py-2 rounded-lg text-right"
          style={{ backgroundColor: `${palette.primary}10` }}
        >
          <div className="text-lg" style={{ color: palette.primary }}>
            {packageData.price.currency} {totalPrice.toLocaleString()}
          </div>
          <div className="text-xs opacity-75">
            for {bookingData.travelers} traveler
            {bookingData.travelers > 1 ? 's' : ''}
          </div>
        </div>
      </div>

      <div className="mt-6 pt-6 border-t border-opacity-20">
        <h3 className="font-medium mb-3">Travelers</h3>
        <ul className="space-y-2">
          {bookingData.travelerInfo
            .slice(0, bookingData.travelers)
            .map((traveler: any, index: number) => (
              <li key={index} className="flex justify-between text-sm">
                <span>Traveler {index + 1}</span>
                <span>{traveler.name}</span>
              </li>
            ))}
        </ul>
      </div>

      <div className="mt-4 pt-4 border-t border-opacity-20">
        <h3 className="font-medium mb-3">Journey Details</h3>
        <ul className="text-sm space-y-1">
          <li className="flex justify-between">
            <span className="opacity-75">Sanctary Protection</span>
            <span>Included</span>
          </li>
          <li className="flex justify-between">
            <span className="opacity-75">Emotional Support</span>
            <span>24/7 Access</span>
          </li>
          <li className="flex justify-between">
            <span className="opacity-75">Flexibility</span>
            <span>High</span>
          </li>
          <li className="flex justify-between mt-2 pt-2 border-t border-opacity-10">
            <span>Total Protection</span>
            <span className="font-medium">
              {packageData.price.currency} {totalPrice.toLocaleString()}
            </span>
          </li>
        </ul>
      </div>
    </EmotionalCard>
  );
};

export default BookingSummary;
