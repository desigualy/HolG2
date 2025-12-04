// components/Offline/TripList.tsx
'use client';

import React, { useMemo, useState } from 'react';

interface Trip {
  id: string;
  title: string;
  location?: string;
  date?: string;
}

interface TripListProps {
  trips?: Trip[];
}

/**
 * Offline TripList
 *
 * - Shows a simple list of cached trips
 * - Supports text filtering
 * - Simple "show trip {n}" command parser for voice / command input
 */
export const TripList: React.FC<TripListProps> = ({ trips = [] }) => {
  const [search, setSearch] = useState('');
  const [activeTripId, setActiveTripId] = useState<string | null>(null);
  const [commandInput, setCommandInput] = useState('');

  const filteredTrips = useMemo(() => {
    if (!search.trim()) return trips;
    const q = search.toLowerCase();
    return trips.filter(
      trip =>
        trip.title.toLowerCase().includes(q) ||
        (trip.location && trip.location.toLowerCase().includes(q)),
    );
  }, [trips, search]);

  const handleCommand = (raw: string) => {
    const text = raw.trim().toLowerCase();
    if (!text) return;

    // very simple parser: "show trip 2"
    const parts = text.split(/\s+/);
    if (parts.length >= 3 && parts[0] === 'show' && parts[1] === 'trip') {
      const indexPart = parts[2];
      const numIndex = parseInt(indexPart, 10);

      if (!Number.isNaN(numIndex)) {
        const trip = filteredTrips[numIndex - 1];
        if (trip) {
          setActiveTripId(trip.id);
          return;
        }
      }
    }

    // If we get here, command not understood – fail softly
    // (no error throw; just ignore for now)
  };

  const handleCommandSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleCommand(commandInput);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex-1">
          <label className="block text-xs font-medium text-slate-700 mb-1" htmlFor="offline-search">
            Search saved trips
          </label>
          <input
            id="offline-search"
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="e.g. Lisbon, winter, family"
            className="w-full rounded-lg border border-mist-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
          />
        </div>

        <form onSubmit={handleCommandSubmit} className="w-full md:w-64">
          <label className="block text-xs font-medium text-slate-700 mb-1" htmlFor="offline-command">
            Command (e.g. &quot;show trip 2&quot;)
          </label>
          <input
            id="offline-command"
            type="text"
            value={commandInput}
            onChange={e => setCommandInput(e.target.value)}
            placeholder='Try: "show trip 1"'
            className="w-full rounded-lg border border-mist-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
          />
        </form>
      </div>

      <div className="border border-mist-200 rounded-xl bg-white divide-y divide-mist-100">
        {filteredTrips.length === 0 && (
          <div className="px-4 py-6 text-sm text-slate-500">
            No offline trips stored yet. Once you’ve planned a journey, we’ll keep a
            lightweight copy here for patchy-signal days.
          </div>
        )}

        {filteredTrips.map((trip, index) => {
          const isActive = trip.id === activeTripId;
          return (
            <button
              key={trip.id}
              type="button"
              onClick={() => setActiveTripId(trip.id)}
              className={[
                'w-full text-left px-4 py-3 flex items-center justify-between gap-3',
                isActive ? 'bg-emerald-50' : 'hover:bg-mist-50',
              ].join(' ')}
            >
              <div>
                <p className="text-sm font-medium text-slate-900 flex items-center gap-2">
                  <span>{trip.title || `Trip ${index + 1}`}</span>
                  <span className="text-[10px] uppercase tracking-wide text-slate-400">
                    #{index + 1}
                  </span>
                </p>
                <p className="text-xs text-slate-500">
                  {trip.location || 'Location not recorded'}
                  {trip.date ? ` • ${trip.date}` : ''}
                </p>
              </div>

              {isActive && (
                <span className="text-[11px] font-medium text-emerald-700 bg-emerald-100 px-2 py-1 rounded-full">
                  Active
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default TripList;
