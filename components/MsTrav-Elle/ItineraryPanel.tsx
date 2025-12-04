
import React from 'react';

export interface ItineraryStop {
  id: string;
  label: string;
  time?: string;
  note?: string;
}

export interface ItineraryPanelProps {
  title?: string;
  stops: ItineraryStop[];
}

export const ItineraryPanel: React.FC<ItineraryPanelProps> = ({
  title = "Itinerary",
  stops,
}) => {
  if (!stops.length) return null;

  return (
    <section className="rounded-xl border border-zinc-800 bg-zinc-950 p-4">
      <h3 className="text-sm font-semibold text-zinc-100 mb-2">{title}</h3>
      <ol className="space-y-2 text-xs">
        {stops.map((stop, index) => (
          <li key={stop.id} className="flex items-start gap-3">
            <span className="mt-[2px] text-[11px] text-zinc-500">
              {index + 1}.
            </span>
            <div className="flex-1">
              <div className="flex items-center justify-between gap-2">
                <p className="text-zinc-200">{stop.label}</p>
                {stop.time && (
                  <span className="text-[10px] text-zinc-500">{stop.time}</span>
                )}
              </div>
              {stop.note && (
                <p className="text-[11px] text-zinc-400">{stop.note}</p>
              )}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
};

export default ItineraryPanel;
