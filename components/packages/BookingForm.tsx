import { useState } from 'react';
import { Price } from '@/types/holiday';

interface BookingFormProps {
  packageId: string;
  price: Price;
  palette: {
    primary: string;
    background: string;
  };
}

export const BookingForm = ({ packageId, price, palette }: BookingFormProps) => {
  const [travelers, setTravelers] = useState(1);
  const [isBooking, setIsBooking] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);
  
  const totalPrice = travelers * price.amount;
  
  const handleBooking = async () => {
    setIsBooking(true);
    setBookingError(null);
    
    try {
      // In real implementation, this would call the booking API
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ packageId, travelers })
      });
      
      if (!response.ok) throw new Error('Booking failed');
      
      // Handle successful booking
      console.log('Booking successful!');
    } catch (err) {
      setBookingError('Booking sanctuary failed. Please try gently again.');
    } finally {
      setIsBooking(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <label htmlFor="travelers" className="font-medium">
          Travelers
        </label>
        <div className="flex items-center">
          <button
            onClick={() => travelers > 1 && setTravelers(travelers - 1)}
            disabled={travelers <= 1}
            className="px-3 py-1 rounded-l border"
            style={{ 
              backgroundColor: travelers > 1 ? palette.background : `${palette.background}80`,
              borderColor: palette.primary
            }}
            aria-label="Decrease traveler count"
          >
            -
          </button>
          <input
            type="number"
            id="travelers"
            min="1"
            max="10"
            value={travelers}
            onChange={(e) => setTravelers(Math.max(1, Math.min(10, parseInt(e.target.value) || 1)))}
            className="w-12 text-center border-t border-b py-1"
            style={{ 
              borderColor: palette.primary,
              backgroundColor: palette.background
            }}
            aria-label="Number of travelers"
          />
          <button
            onClick={() => travelers < 10 && setTravelers(travelers + 1)}
            disabled={travelers >= 10}
            className="px-3 py-1 rounded-r border"
            style={{ 
              backgroundColor: travelers < 10 ? palette.background : `${palette.background}80`,
              borderColor: palette.primary
            }}
            aria-label="Increase traveler count"
          >
            +
          </button>
        </div>
      </div>
      
      <div className="flex justify-between items-center pt-2 border-t mt-4">
        <div>
          <div className="font-medium">Total</div>
          <div className="text-xl" style={{ color: palette.primary }}>
            {price.currency} {totalPrice.toLocaleString()}
          </div>
        </div>
        <button
          id="book-button"
          onClick={handleBooking}
          disabled={isBooking}
          className="px-6 py-3 rounded-lg font-medium transition-opacity"
          style={{ 
            backgroundColor: palette.primary,
            color: palette.background,
            opacity: isBooking ? 0.7 : 1
          }}
          aria-busy={isBooking}
          aria-label="Book this sanctuary"
        >
          {isBooking ? 'Securing Sanctuary...' : 'Book Sanctuary'}
        </button>
      </div>
      
      {bookingError && (
        <div className="mt-3 p-3 rounded text-center" style={{ backgroundColor: `${palette.primary}20` }}>
          {bookingError}
        </div>
      )}
    </div>
  );
};
export default function AutoStubComponent() { return null; }
