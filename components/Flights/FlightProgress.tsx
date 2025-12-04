import { cn } from '@/lib/utils';

const FlightProgress = ({ duration }: { duration: string }) => {
  // Convert duration like "8h 45m" to minutes
  const convertToMinutes = (dur: string) => {
    const [hours, minutes] = dur.split('h ');
    return parseInt(hours) * 60 + parseInt(minutes.replace('m', ''));
  };
  
  const totalMinutes = convertToMinutes(duration);
  const progress = 100; // Visual representation of full flight
  
  return (
    <div className="mt-4 w-full">
      <div className="relative pt-1">
        <div className="flex items-center justify-between">
          <div className="text-xs text-soft-foreground">
            Departure
          </div>
          <div className="text-xs text-soft-foreground">
            Arrival
          </div>
        </div>
        <div className="overflow-hidden h-2 mt-1 text-xs flex rounded-full bg-soft-background">
          <div 
            style={{ width: `${progress}%` }}
            className={cn(
              "shadow-none flex flex-col text-center whitespace-nowrap justify-center",
              "bg-gradient-to-r from-gentle-blue to-gentle-purple"
            )}
          ></div>
        </div>
        <div className="mt-1 text-xs text-soft-foreground text-center">
          {duration} flight time
        </div>
      </div>
    </div>
  );
};

export default FlightProgress;