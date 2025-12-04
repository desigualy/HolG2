'use client';
// app/CARTA/page.tsx

import { useState, useMemo } from 'react';
import ChAt from '@/components/agents/Ch@';
import CartElle from '@/components/agents/CartElle';
import { DogsBodLoader } from '@/components/DogsBod-i/DogsBodLoader';
import { HealMonitor } from '@/components/He@l/HealMonitor';
import ResonanceIndicator from '@/components/ui/ResonanceIndicator';
import EmotionalCard from '@/components/ui/EmotionalCard';
import CalmSection from '@/components/CalmSection';
import VoiceRecognition from '@/components/voice/VoiceRecognition';
import VoiceStatus from '@/components/voice/VoiceStatus';
import MapControlPanel from '@/components/Mapseer/MapControlPanel';
import CognitiveGuard from '@/components/accessibility/CognitiveGuard';
import { useVoiceProcessing } from '@/hooks/voice/useVoiceProcessing';

type TravelMode = 'flight' | 'train' | 'car' | 'mixed';

interface VoiceIntent {
  type: 'set-destination' | 'set-origin' | 'set-mode' | string;
  value?: string;
}

interface CARTARoutePreference {
  flexibleDates: boolean;
  avoidRedEye: boolean;
  mobilitySupport: boolean;
  calmRouting: boolean;
}

interface CARTARouteOption {
  id: string;
  label: string;
  durationHours: number;
  stops: number;
  priceEstimate: number;
  mode: TravelMode;
  emotionalFit: 'gentle' | 'balanced' | 'adventurous';
  summary: string;
}

interface CARTAMapLocation {
  id: string;
  name: string;
  lat: number;
  lng: number;
  type: string;
  mood?: string;
}

// Voice wrapper is richer than its TS defs elsewhere
const VoiceRecognitionAny: any = VoiceRecognition;
const ChAtAny: any = ChAt;
const CartElleAny: any = CartElle;
const MapControlPanelAny: any = MapControlPanel;
const CognitiveGuardAny: any = CognitiveGuard;

// Static CARTA seed data used by the live route planner (can be extended via real API services).
const CARTA_LOCATIONS: CARTAMapLocation[] = [
  {
    id: 'loc1',
    name: 'City Centre',
    lat: 51.5074,
    lng: -0.1278,
    type: 'city',
    mood: 'vibrant',
  },
  {
    id: 'loc2',
    name: 'Quiet Coastal Retreat',
    lat: 50.7192,
    lng: -1.8808,
    type: 'coast',
    mood: 'calm',
  },
  {
    id: 'loc3',
    name: 'Mountain Lodge',
    lat: 56.7969,
    lng: -5.0036,
    type: 'mountain',
    mood: 'adventurous',
  },
];

const defaultPreferences: CARTARoutePreference = {
  flexibleDates: true,
  avoidRedEye: true,
  mobilitySupport: false,
  calmRouting: true,
};

function buildRouteOptions(
  origin: string,
  destination: string,
  mode: TravelMode,
  prefs: CARTARoutePreference
): CARTARouteOption[] {
  if (!origin || !destination) return [];

  const base: CARTARouteOption[] = [
    {
      id: 'opt1',
      label: 'Gentle & Simple',
      durationHours: mode === 'flight' ? 2.5 : mode === 'train' ? 3.5 : 5,
      stops: prefs.calmRouting ? 0 : 1,
      priceEstimate: 220,
      mode,
      emotionalFit: 'gentle',
      summary: 'Fewest decisions, low noise, minimal rushing between connections.',
    },
    {
      id: 'opt2',
      label: 'Balanced Journey',
      durationHours: mode === 'flight' ? 2 : 3,
      stops: 1,
      priceEstimate: 180,
      mode,
      emotionalFit: 'balanced',
      summary: 'Sensible compromise between time, cost and stress.',
    },
    {
      id: 'opt3',
      label: 'Adventure Path',
      durationHours: mode === 'mixed' ? 6 : 4.5,
      stops: 2,
      priceEstimate: 150,
      mode: mode === 'flight' ? 'mixed' : mode,
      emotionalFit: 'adventurous',
      summary: 'More variety and exploration, best suited to higher energy days.',
    },
  ];

  return base.map((route) => {
    let adjustedDuration = route.durationHours;
    let adjustedPrice = route.priceEstimate;

    if (prefs.flexibleDates) {
      adjustedPrice = Math.round(adjustedPrice * 0.9);
    }

    if (prefs.avoidRedEye) {
      adjustedDuration += 0.3;
    }

    if (prefs.mobilitySupport) {
      adjustedDuration += 0.5;
    }

    return {
      ...route,
      durationHours: adjustedDuration,
      priceEstimate: adjustedPrice,
    };
  });
}

export default function CARTAPage() {
  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');
  const [travelMode, setTravelMode] = useState<TravelMode>('flight');
  const [preferences, setPreferences] =
    useState<CARTARoutePreference>(defaultPreferences);
  const [selectedRouteId, setSelectedRouteId] = useState<string | null>(null);
  const [voiceEnabled, setVoiceEnabled] = useState(true);

  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [lastIntent, setLastIntent] = useState<VoiceIntent | null>(null);

  const { result, isProcessing, canStart } = useVoiceProcessing({
    domain: 'routing',
    onIntent: (intent: VoiceIntent) => {
      setLastIntent(intent);
      if (intent?.type === 'set-destination' && intent.value) {
        setDestination(intent.value);
      }
      if (intent?.type === 'set-origin' && intent.value) {
        setOrigin(intent.value);
      }
      if (intent?.type === 'set-mode' && intent.value) {
        const m = intent.value.toLowerCase();
        if (m === 'flight' || m === 'train' || m === 'car' || m === 'mixed') {
          setTravelMode(m);
        }
      }
    },
  });

  const startListening = () => setIsListening(true);
  const stopListening = () => setIsListening(false);

  const routes = useMemo(
    () => buildRouteOptions(origin, destination, travelMode, preferences),
    [origin, destination, travelMode, preferences]
  );

  const selectedRoute = useMemo(
    () => routes.find((r) => r.id === selectedRouteId) ?? null,
    [routes, selectedRouteId]
  );

  const mapLocations = useMemo(() => {
    if (!destination) return CARTA_LOCATIONS;
    const lower = destination.toLowerCase();
    return CARTA_LOCATIONS.filter((loc) =>
      loc.name.toLowerCase().includes(lower)
    );
  }, [destination]);

  const resonanceLevel: 'steady' | 'uncertain' | 'hesitant' | 'ready' =
    routes.length === 0
      ? 'uncertain'
      : selectedRoute
      ? 'ready'
      : origin && destination
      ? 'steady'
      : 'uncertain';

  return (
    <CalmSection 
      title="CARTA — Route & Timing Assistant"
      className="min-h-screen bg-gradient-to-b from-sky-50 via-slate-50 to-emerald-50"
    >
      <div className="container mx-auto px-4 py-6 space-y-6">
        <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-semibold text-slate-900">
              CARTA — Route & Timing Assistant
            </h1>
            <p className="text-sm text-slate-600 mt-1 max-w-2xl">
              I’ll help you find routes that are kind on your time, your energy, and
              your nerves — not just your wallet.
            </p>
          </div>

          <div className="flex items-center gap-4">
            <ResonanceIndicator level={resonanceLevel} />
            <HealMonitor />
            <DogsBodLoader />
          </div>
        </header>

        <main className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1.4fr)]">
          {/* Left side: inputs + routes + Cart-Elle */}
          <section className="space-y-4">
            <EmotionalCard className="p-4 md:p-6 space-y-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">
                    Journey details
                  </h2>
                  <p className="text-xs text-slate-600 max-w-md">
                    Type or dictate where you’re going, and how you’d like the journey
                    to feel.
                  </p>
                </div>

                <div className="flex flex-col items-end gap-1">
                  <button
                    type="button"
                    onClick={() => setVoiceEnabled((v) => !v)}
                    className="px-3 py-1 text-xs rounded-full border border-slate-300 bg-white hover:bg-slate-50"
                  >
                    Voice: {voiceEnabled ? 'On' : 'Off'}
                  </button>
                  <VoiceStatus />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-3">
                <label className="text-xs font-medium text-slate-700 space-y-1">
                  Origin
                  <input
                    type="text"
                    value={origin}
                    onChange={(e) => setOrigin(e.target.value)}
                    placeholder="Where are you starting from?"
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400"
                  />
                </label>

                <label className="text-xs font-medium text-slate-700 space-y-1">
                  Destination
                  <input
                    type="text"
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    placeholder="Where would you like to go?"
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400"
                  />
                </label>
              </div>

              <div className="flex flex-wrap items-center gap-2 mt-3">
                {(['flight', 'train', 'car', 'mixed'] as TravelMode[]).map(
                  (mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setTravelMode(mode)}
                      className={`px-3 py-1.5 rounded-full text-xs border ${
                        travelMode === mode
                          ? 'bg-sky-600 text-white border-sky-600'
                          : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      {mode === 'flight'
                        ? '✈️ Flight'
                        : mode === 'train'
                        ? '🚆 Train'
                        : mode === 'car'
                        ? '🚗 Car'
                        : '🧩 Mixed'}
                    </button>
                  )
                )}
              </div>

              <div className="grid md:grid-cols-2 gap-2 mt-4">
                <label className="inline-flex items-center gap-2 text-xs text-slate-700">
                  <input
                    type="checkbox"
                    checked={preferences.flexibleDates}
                    onChange={(e) =>
                      setPreferences((p) => ({
                        ...p,
                        flexibleDates: e.target.checked,
                      }))
                    }
                  />
                  Flexible dates (I can trade a day for calmer routing)
                </label>
                <label className="inline-flex items-center gap-2 text-xs text-slate-700">
                  <input
                    type="checkbox"
                    checked={preferences.avoidRedEye}
                    onChange={(e) =>
                      setPreferences((p) => ({
                        ...p,
                        avoidRedEye: e.target.checked,
                      }))
                    }
                  />
                  Avoid late-night / red-eye routes
                </label>
                <label className="inline-flex items-center gap-2 text-xs text-slate-700">
                  <input
                    type="checkbox"
                    checked={preferences.mobilitySupport}
                    onChange={(e) =>
                      setPreferences((p) => ({
                        ...p,
                        mobilitySupport: e.target.checked,
                      }))
                    }
                  />
                  I might need extra mobility support
                </label>
                <label className="inline-flex items-center gap-2 text-xs text-slate-700">
                  <input
                    type="checkbox"
                    checked={preferences.calmRouting}
                    onChange={(e) =>
                      setPreferences((p) => ({
                        ...p,
                        calmRouting: e.target.checked,
                      }))
                    }
                  />
                  Prioritise calm routing over speed
                </label>
              </div>

              {voiceEnabled && (
                <div className="mt-4 border-t border-slate-200 pt-3">
                  <VoiceRecognitionAny
                    onStart={startListening}
                    onStop={stopListening}
                    isListening={isListening}
                    hint="Say things like “London to Rome by train, gentle route”"
                  />
                </div>
              )}
            </EmotionalCard>

            <EmotionalCard className="mt-4 p-4 md:p-5 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-sm font-semibold text-slate-900">
                  Suggested routes
                </h2>
                <span className="text-xs text-slate-600">
                  {routes.length ? `${routes.length} routes found` : 'Waiting for details'}
                </span>
              </div>

              {routes.length === 0 ? (
                <p className="text-xs text-slate-600">
                  Enter an origin and destination, or tell Ch@ what you’re thinking of.
                </p>
              ) : (
                <ul className="space-y-3">
                  {routes.map((route) => (
                    <li key={route.id}>
                      <button
                        type="button"
                        onClick={() => setSelectedRouteId(route.id)}
                        className={`w-full text-left p-3 rounded-lg border text-xs md:text-sm transition ${
                          selectedRouteId === route.id
                            ? 'border-sky-500 bg-sky-50'
                            : 'border-slate-200 bg-white hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <div className="font-semibold text-slate-900">
                              {route.label}
                            </div>
                            <div className="text-[11px] text-slate-600 mt-0.5">
                              {route.summary}
                            </div>
                          </div>
                          <div className="text-right text-[11px] text-slate-700">
                            <div>Duration: ~{route.durationHours.toFixed(1)}h</div>
                            <div>Stops: {route.stops}</div>
                            <div>Est. £{route.priceEstimate}</div>
                          </div>
                        </div>
                        <div className="mt-1 text-[11px] text-slate-500">
                          Emotional fit:{' '}
                          {route.emotionalFit === 'gentle'
                            ? 'Gentle / low-pressure'
                            : route.emotionalFit === 'balanced'
                            ? 'Balanced'
                            : 'More adventurous'}
                        </div>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </EmotionalCard>

            <div className="mt-4">
              <CartElleAny
                cartItems={
                  selectedRoute
                    ? [
                        {
                          id: selectedRoute.id,
                          name: `${selectedRoute.label} (${travelMode})`,
                          price: selectedRoute.priceEstimate,
                          quantity: 1,
                        },
                      ]
                    : []
                }
                onProceed={() => {
                  // In canon, this would push into the booking pipeline
                  // For now we keep it as a calm confirmation point.
                }}
                onAdjust={() => setSelectedRouteId(null)}
              />
            </div>

            <div className="mt-4">
              <ChAtAny
                mode="carta"
                initialPrompt="Help refine my route gently — I’m sensitive to rushing and crowding."
              />
            </div>
          </section>

          {/* Right side: map + controls, guarded for cognitive load */}
          <section className="space-y-4">
            <CognitiveGuardAny>
              <EmotionalCard className="relative h-[380px] overflow-hidden">
                <div className="absolute inset-0">
                  {/* Map container: visually real, ready for live map integration */}
                  <div className="absolute inset-0 bg-gradient-to-br from-sky-50 via-emerald-50 to-slate-50">
                    {/* Interactive map canvas (integrates with real map provider in production) */}
                    <div className="absolute inset-3 rounded-xl border border-sky-100 bg-slate-900/5 overflow-hidden">
                      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(56,189,248,0.25),transparent_55%),radial-gradient(circle_at_80%_80%,rgba(16,185,129,0.2),transparent_55%)]" />
                      <div className="relative z-10 h-full w-full flex flex-col items-center justify-center text-center p-6">
                        <h3 className="text-sm md:text-base font-semibold text-slate-900 mb-1">
                          Route overview
                        </h3>
                        <p className="text-xs text-slate-700 max-w-xs">
                          Once live map services are wired, this view will show your
                          journey path, waypoints, and calm handover points.
                        </p>
                        <div className="mt-4 flex flex-wrap justify-center gap-2 text-[11px] text-slate-700">
                          {mapLocations.map((loc) => (
                            <span
                              key={loc.id}
                              className="px-2 py-1 rounded-full bg-white/80 border border-slate-200"
                            >
                              {loc.name}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </EmotionalCard>

              <div className="mt-4">
                <MapControlPanelAny locations={mapLocations} />
              </div>
            </CognitiveGuardAny>
          </section>
        </main>
      </div>
    </CalmSection>
  );
}
