import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { Plane } from 'lucide-react';

const FlightSummaryCard = ({ flight }: { flight: any }) => {
  const formatTime = (dateString: string) => {
    return format(new Date(dateString), 'h:mm a');
  };

  return (
    <div className="border border-soft-divider rounded-xl overflow-hidden">
      <div className={cn(
        "p-4 flex justify-between items-center",
        "bg-gradient-to-r from-soft-background to-gentle-background"
      )}>
        <div>
          <div className="text-lg font-gentle">{flight.airline}</div>
          <div className="text-sm text-soft-foreground">Flight {flight.flightNumber}</div>
        </div>
        <div className="text-right">
          <div className="text-xl font-gentle">
            {flight.price} {flight.currency}
          </div>
          <div className="text-sm text-soft-foreground">
            {flight.passengers} passenger{flight.passengers > 1 ? 's' : ''}
          </div>
        </div>
      </div>
      
      <div className="p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="text-lg font-medium">
            {flight.departure.airport}
          </div>
          <div className="text-lg font-medium">
            {flight.arrival.airport}
          </div>
        </div>
        
        <div className="flex items-center justify-between">
          <div className="text-sm">{formatTime(flight.departure.time)}</div>
          <div className="flex flex-col items-center">
            <Plane className="h-5 w-5 text-gentle-focus rotate-90" />
            <div className="text-xs text-soft-foreground mt-1">Non-stop</div>
          </div>
          <div className="text-sm">{formatTime(flight.arrival.time)}</div>
        </div>
        
        <div className="flex justify-between mt-4 text-sm text-soft-foreground">
          <div>{flight.departure.city}</div>
          <div>{flight.arrival.city}</div>
        </div>
      </div>
    </div>
  );
};

export default FlightSummaryCard;