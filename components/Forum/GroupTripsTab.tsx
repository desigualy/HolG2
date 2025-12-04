// components/Forum/GroupTripsTab.tsx
import React, { useState, useEffect, useCallback } from 'react';
import { useTrollScan } from '@/hooks/useTrollScan';
import useVoiceNav from '@/hooks/accessibility/useVoiceNav';
import { useEmotionalResonance } from '@/hooks/emotional/useEmotionalResonance';
import { useDyslexiaFont } from '@/hooks/accessibility/useDyslexiaFont';
import TripCard from './TripCard';
import SponsoredTripBadge from './SponsoredTripBadge';
import { CalmSection } from '../ui';
import GentleTitle from '../ui/GentleTitle';
import ResonanceIndicator from '../ui/ResonanceIndicator';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faUsers,
  faCalendarAlt,
  faMapMarkerAlt,
  faSpinner,
  faExclamationTriangle,
} from '@fortawesome/free-solid-svg-icons';

// Local GroupTrip type to match usage in this file
interface GroupTrip {
  id: string;
  title: string;
  destination: string;
  startDate: string;
  endDate: string;
  participants: number;
  description: string;
  sponsored: boolean;
  resonanceScore: number;
  tags: string[];
}

// Runtime TripCard with relaxed typing for children / extra props
const SafeTripCard = TripCard as any;

const GROUP_TRIPS_DATA: GroupTrip[] = [
  {
    id: 'gt1',
    title: 'Coastal Mindfulness Retreat',
    destination: 'Santorini, Greece',
    startDate: '2023-10-15',
    endDate: '2023-10-22',
    participants: 8,
    description:
      'A calm journey focusing on mindfulness and gentle exploration of volcanic beaches',
    sponsored: true,
    resonanceScore: 0.87,
    tags: ['calm', 'mindfulness', 'accessible'],
  },
  {
    id: 'gt2',
    title: 'Forest Sound Bathing Experience',
    destination: 'Black Forest, Germany',
    startDate: '2023-11-05',
    endDate: '2023-11-12',
    participants: 6,
    description:
      'Immerse in nature sounds with guided audio therapy sessions',
    sponsored: false,
    resonanceScore: 0.92,
    tags: ['nature', 'sound-therapy', 'low-stimulation'],
  },
  {
    id: 'gt3',
    title: 'Desert Stargazing Group',
    destination: 'Atacama Desert, Chile',
    startDate: '2023-12-01',
    endDate: '2023-12-08',
    participants: 10,
    description:
      'Low-light astronomy experience with sensory-friendly accommodations',
    sponsored: true,
    resonanceScore: 0.78,
    tags: ['astronomy', 'sensory-friendly', 'dark-sky'],
  },
];

const GroupTripsTab: React.FC = () => {
  const { isDyslexic } = useDyslexiaFont();
  const [trips, setTrips] = useState<GroupTrip[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { registerCommand, unregisterCommand } = useVoiceNav();
  const { currentResonance } = useEmotionalResonance();

  // Initialize Troll scanning with relaxed typing
  const trollScan = useTrollScan() as any;
  const trollFlags: Record<string, any> = trollScan?.trollFlags ?? {};
  const scanComplete: boolean = !!trollScan?.scanComplete;
  const initiateScan: ((content: string[]) => void) | undefined =
    trollScan?.initiateScan;

  const fontClass = isDyslexic
    ? 'font-opendyslexic leading-relaxed'
    : 'font-sans';

  const fetchGroupTrips = useCallback(async () => {
    try {
      setIsLoading(true);
      // In production, this would call Ms Trav-Elle's itinerary service
      // Simulating API delay
      await new Promise(resolve => setTimeout(resolve, 800));

      // Apply Oracle resonance filtering
      const filteredTrips = GROUP_TRIPS_DATA.filter(
        trip => trip.resonanceScore >= currentResonance - 0.15,
      );

      setTrips(filteredTrips);

      if (initiateScan) {
        initiateScan(filteredTrips.map(trip => trip.description));
      }
    } catch (_err) {
      setError(
        'Connection to journey sculptor interrupted. Please try gently again.',
      );
    } finally {
      setIsLoading(false);
    }
  }, [currentResonance, initiateScan]);

  useEffect(() => {
    fetchGroupTrips();

    // Set up voice commands
    if (!registerCommand || !unregisterCommand) return;

    registerCommand('reload trips', fetchGroupTrips);
    registerCommand('show trips', () =>
      document.getElementById('group-trips')?.focus(),
    );

    return () => {
      unregisterCommand('reload trips');
      unregisterCommand('show trips');
    };
  }, [fetchGroupTrips, registerCommand, unregisterCommand]);

  const handleJoinInterest = (tripId: string) => {
    // Emotionally attuned confirmation
    const w = window as any;
    if (w.confirmGently) {
      w.confirmGently(
        'Show interest in this journey?',
        "We'll gently notify the trip coordinator. You can change anytime.",
        () => console.log(`Joined trip ${tripId}`),
      );
    } else {
      console.log(`Joined trip ${tripId}`);
    }
  };

  if (error) {
    return (
      <CalmSection title="Group trips error" aria-live="polite">
        <div className="flex items-start p-4 bg-rose-50 bg-opacity-50 rounded-lg border border-rose-200">
          <FontAwesomeIcon
            icon={faExclamationTriangle}
            className="text-rose-500 mt-1 mr-3"
          />
          <div>
            <GentleTitle level={3} className="text-rose-700">
              Gentle Interruption
            </GentleTitle>
            <p className={`${fontClass} text-rose-600`}>
              {error} <br />
              <button
                onClick={fetchGroupTrips}
                className="mt-2 px-4 py-2 bg-rose-100 hover:bg-rose-200 rounded-lg text-rose-800 transition-colors"
                aria-label="Try again to load group trips"
              >
                Try Gently Again
              </button>
            </p>
          </div>
        </div>
      </CalmSection>
    );
  }

  return (
    <section
      id="group-trips"
      className="pb-8"
      aria-label="Group trips"
      aria-busy={isLoading}
    >
      <CalmSection title="Shared journeys">
        <div className="flex items-center mb-6">
          <GentleTitle level={2} className="mr-3">
            Shared Journeys
          </GentleTitle>
          {/* currentResonance is 0–1, indicator expects 0–100 */}
          <ResonanceIndicator resonanceLevel={currentResonance * 100} />
        </div>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-12">
            <FontAwesomeIcon
              icon={faSpinner}
              spin
              className="text-blue-400 text-3xl mb-4"
              aria-hidden="true"
            />
            <p className={`${fontClass} text-gray-600`}>
              Sculpting journeys with Ms Trav-Elle...
            </p>
          </div>
        ) : trips.length === 0 ? (
          <div className="p-6 bg-blue-50 rounded-lg border border-blue-200">
            <p className={`${fontClass} text-gray-700`}>
              No journeys match your current resonance.
              <br />
              <button
                onClick={() =>
                  (window as any).voiceFirst?.activate?.('Ch@')
                }
                className="mt-3 text-blue-600 hover:text-blue-800 underline"
                aria-label="Ask Ch@ for assistance"
              >
                Ask Ch@ to adjust journey parameters
              </button>
            </p>
          </div>
        ) : (
          <ul className="space-y-6">
            {trips.map(trip => (
              <SafeTripCard
                key={trip.id}
                className={`${fontClass} ${
                  trollFlags[trip.id]
                    ? 'border-amber-200 bg-amber-50'
                    : ''
                }`}
                aria-labelledby={`trip-title-${trip.id}`}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <GentleTitle level={3} className="text-gray-800">
                      <span id={`trip-title-${trip.id}`}>{trip.title}</span>
                    </GentleTitle>

                    {trip.sponsored && (
                      <SponsoredTripBadge className="mt-1" />
                    )}
                  </div>

                  <div className="flex items-center">
                    <span className="text-sm bg-blue-100 text-blue-800 px-2 py-1 rounded">
                      <FontAwesomeIcon
                        icon={faUsers}
                        className="mr-1"
                      />
                      {trip.participants} travelers
                    </span>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  <span className="flex items-center text-gray-600">
                    <FontAwesomeIcon
                      icon={faMapMarkerAlt}
                      className="mr-2 text-gray-500"
                    />
                    {trip.destination}
                  </span>
                  <span className="flex items-center text-gray-600">
                    <FontAwesomeIcon
                      icon={faCalendarAlt}
                      className="mr-2 text-gray-500"
                    />
                    {trip.startDate} → {trip.endDate}
                  </span>
                </div>

                <div className="mt-4">
                  <p
                    className={`${
                      trollFlags[trip.id]
                        ? 'text-amber-700'
                        : 'text-gray-700'
                    }`}
                  >
                    {trollFlags[trip.id]
                      ? 'This journey description is being gently reviewed for kindness'
                      : trip.description}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  {trip.tags.map((tag: string) => (
                    <span
                      key={tag}
                      className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="mt-6 flex justify-end">
                  <button
                    onClick={() => handleJoinInterest(trip.id)}
                    className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
                    aria-label={`Express interest in ${trip.title}`}
                  >
                    Show Gentle Interest
                  </button>
                </div>
              </SafeTripCard>
            ))}
          </ul>
        )}

        {!isLoading && scanComplete && trips.length > 0 && (
          <div className="mt-8 text-center text-sm text-gray-500">
            <p className={fontClass}>
              Protected by Troll agent • All journeys filtered for kindness
            </p>
          </div>
        )}
      </CalmSection>
    </section>
  );
};

export default GroupTripsTab;
