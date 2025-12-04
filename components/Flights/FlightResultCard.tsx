import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Plane, Star, MapPin } from 'lucide-react';
import PriceTrendTag from '@/components/deals/PriceTrendTag';
import { format } from 'date-fns';

const PriceTrendTagAny = PriceTrendTag as any;

const FlightResultCard = ({
  flight,
  onSave,
  onSelect,
}: {
  flight: any;
  onSave: (id: string) => void;
  onSelect: (id: string) => void;
}) => {
  const formatTime = (dateString: string) => {
    return format(new Date(dateString), 'h:mm a');
  };

  const formatDuration = (duration: string) => {
    return duration.replace('h ', 'h ').replace('m', 'm');
  };

  return (
    <div className="border border-soft-divider rounded-xl overflow-hidden transition-all hover:shadow-gentle">
      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-7 gap-6">
          {/* Airline & Flight Number */}
          <div className="md:col-span-2">
            <div className="font-gentle text-lg mb-1">{flight.airline}</div>
            <div className="text-sm text-soft-foreground">Flight {flight.flightNumber}</div>
            <div className="text-sm mt-2">
              <div className="flex items-center">
                <MapPin className="h-4 w-4 mr-1 text-gentle-focus" />
                {flight.departure.airport} → {flight.arrival.airport}
              </div>
            </div>
          </div>

          {/* Departure & Arrival */}
          <div className="md:col-span-2">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="font-medium">{formatTime(flight.departure.time)}</div>
                <div className="text-sm text-soft-foreground">Departure</div>
              </div>
              <div>
                <div className="font-medium">{formatTime(flight.arrival.time)}</div>
                <div className="text-sm text-soft-foreground">Arrival</div>
              </div>
            </div>
          </div>

          {/* Duration & Stops */}
          <div className="md:col-span-1">
            <div className="font-medium">{formatDuration(flight.duration)}</div>
            <div className="text-sm text-soft-foreground">
              {flight.stops === 0
                ? 'Non-stop'
                : `${flight.stops} stop${flight.stops > 1 ? 's' : ''}`}
            </div>
          </div>

          {/* Price & Actions */}
          <div className="md:col-span-2 flex flex-col items-end">
            <div className="flex items-baseline mb-2">
              <div className="text-2xl font-gentle">
                {flight.price} {flight.currency}
              </div>
              <PriceTrendTagAny trend={flight.priceTrend} className="ml-2" />
            </div>

            <div className="flex gap-2">
              <Button
                variant={
                  (flight.favorite ? 'gentle' : 'gentle-secondary') as any
                }
                size="sm"
                onClick={() => onSave(flight.id)}
                aria-label={flight.favorite ? 'Remove from saved' : 'Save flight'}
              >
                <Star
                  className={`h-4 w-4 ${flight.favorite ? 'fill-current' : ''}`}
                />
              </Button>
              <Button
                variant={'gentle' as any}
                size="sm"
                onClick={() => onSelect(flight.id)}
                aria-label="Select flight"
              >
                Select
              </Button>
            </div>
          </div>
        </div>

        {/* Additional Info */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-6 pt-6 border-t border-soft-divider">
          <div className="flex items-center">
            <div
              className={cn(
                'w-3 h-3 rounded-full mr-2',
                flight.emissionRating === 'Efficient'
                  ? 'bg-gentle-green'
                  : flight.emissionRating === 'Average'
                  ? 'bg-gentle-amber'
                  : 'bg-gentle-red'
              )}
            />
            <div className="text-sm">
              {flight.carbonEmission} • {flight.emissionRating}
            </div>
          </div>

          <div className="text-sm">
            <span className="font-medium">Aircraft:</span> {flight.aircraft}
          </div>

          <div className="text-sm">
            <span className="font-medium">Amenities:</span>{' '}
            {flight.amenities.join(', ')}
          </div>

          <div className="text-sm">
            <span className="font-medium">Terminals:</span>{' '}
            {flight.departure.terminal} → {flight.arrival.terminal}
          </div>
        </div>
      </div>
    </div>
  );
};

export default FlightResultCard;
