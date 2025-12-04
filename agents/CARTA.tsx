'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { useAgentEngine } from '@/context/AgentEngine';

interface Props {
  destination: string;
}

type Coords = { lat: number; lng: number } | null;

export default function CARTA({ destination }: Props) {
  const [coords, setCoords] = useState<Coords>(null);
  const [status, setStatus] = useState<string>('Routing...');

  // FIX: correct the type so TS stops complaining
  const { setDestinationContext } =
    (useAgentEngine() as {
      setDestinationContext?: (context: {
        destination: string;
        coords: Coords;
      }) => void;
    }) || {};

  useEffect(() => {
    if (!destination) return;

    const geocode = async () => {
      const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
      if (!apiKey) {
        setStatus('Missing Maps API key.');
        return;
      }

      try {
        const res = await fetch(
          `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(
            destination,
          )}&key=${apiKey}`,
        );
        const json = await res.json();

        if (json.status === 'OK' && json.results[0]) {
          const loc = json.results[0].geometry.location as {
            lat: number;
            lng: number;
          };

          setCoords(loc);

          // FIXED: send one context object
          setDestinationContext?.({
            destination,
            coords: loc,
          });

          await supabase.from('user_location_logs').insert([
            {
              destination,
              lat: loc.lat,
              lng: loc.lng,
              created_at: new Date().toISOString(),
            },
          ]);

          setStatus('Trail locked. CARTA has the path.');
        } else {
          setStatus('No coordinates found. Fallback engaged.');
        }
      } catch (err) {
        console.error('CARTA geocode error', err);
        setStatus('CARTA failed to geocode — Oracle alerted.');
      }
    };

    void geocode();
  }, [destination, setDestinationContext]);

  return (
    <div
      className="fixed bottom-4 left-4 p-3 text-sm rounded bg-blue-900 text-blue-100 shadow backdrop-blur-md"
      role="status"
      aria-live="polite"
    >
      <span className="text-cyan-300 font-bold">CARTA:</span> {status}
      {coords && (
        <span className="ml-2 text-xs opacity-70">
          ({coords.lat.toFixed(3)}, {coords.lng.toFixed(3)})
        </span>
      )}
    </div>
  );
}
