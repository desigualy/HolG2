'use client';

import React, { useState, useEffect, useRef } from 'react';
import GentleTitle from '@/components/ui/GentleTitle';
import EmotionalCard from '@/components/ui/EmotionalCard';
import ResonanceIndicator from '@/components/ui/ResonanceIndicator';
import { useEmotionalResonance } from '@/hooks/emotional/useEmotionalResonance';
import { useCognitiveLoad } from '@/hooks/cognitive/useCognitiveLoad';
import DogsBodLoader from '@/components/DogsBod-i/DogsBodLoader';
import HealMonitor from '@/components/He@l/HealMonitor';
import CartElleOverlay from '@/components/Mapseer/CartElleOverlay';
import { neurodiverseTime } from '@/utils/neurodiverseTime';
import { SoulprintId } from '@/utils/soulprintId';
import { useSessionMemory } from '@/hooks/useSessionMemory';
import useVoiceContext from '@/context/ChAtContext';
import { OracleContext } from '@/context/OracleContext';
import CaptainFailSafe from '@/components/agents/CaptainFailSafe';
import MissTriv from '@/components/agents/MissTriv';

// Locations with emotional resonance data
type CartaLocation = {
  id: string;
  name: string;
  coords: [number, number];
  resonance: string;
  color: string;
  description: string;
  streetView: string;
};

const LOCATIONS: CartaLocation[] = [
  {
    id: 'paris',
    name: 'Paris, France',
    coords: [48.8566, 2.3522],
    resonance: 'romantic',
    color: 'bg-pink-500',
    description: 'City of light and love',
    streetView: 'https://maps.app.goo.gl/5J6J7J8J9J0J1J2J3',
  },
  // More locations...
];

// Emotional phase colors
const PHASE_COLORS = {
  calm: 'from-blue-400 to-blue-600',
  curious: 'from-green-400 to-green-600',
  excited: 'from-yellow-400 to-yellow-600',
  reflective: 'from-purple-400 to-purple-600',
  romantic: 'from-pink-400 to-pink-600',
};

export const CARTA = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [journeyPath, setJourneyPath] = useState<string[]>(['paris', 'kyoto', 'santorini']);
  const [activeLocation, setActiveLocation] = useState('kyoto');
  const [viewMode, setViewMode] = useState<'map' | 'street'>('map');
  const [mapLoaded, setMapLoaded] = useState(false);
  const [trailIntensity, setTrailIntensity] = useState(0.7);
  const mapRef = useRef<HTMLDivElement>(null);

  // Hooks integration
  const { resonanceLevel, updateEmotion } = useEmotionalResonance() as any;
  const { cognitiveLoad, reduceLoad } = useCognitiveLoad();
  const { memory, storeMemory } = useSessionMemory<{
    journeyPath: string[];
    activeLocation: string;
  }>('CARTASession', {
    journeyPath: ['paris', 'kyoto', 'santorini'],
    activeLocation: 'kyoto',
  });
  const chAtContext = useVoiceContext() as any;
  const oracleRaw = OracleContext ? OracleContext() : null;
  const oracleTone: string = (oracleRaw as any)?.oracleTone ?? 'calm';

  // Initialize
  useEffect(() => {
    if (memory?.journeyPath) {
      setJourneyPath(memory.journeyPath);
      setActiveLocation(memory.activeLocation || 'kyoto');
    }

    // Nudge emotional state towards curiosity
    updateEmotion?.('curious' as any, 0.6);

    // Reduce cognitive load as CARTA boots up
    reduceLoad(0.6);

    const timer = setTimeout(() => {
      setMapLoaded(true);
      chAtContext?.sendToChAt?.('CARTA maps initialized');
    }, 1500);

    return () => {
      clearTimeout(timer);
      void storeMemory({ journeyPath, activeLocation });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [memory, updateEmotion, reduceLoad, chAtContext, journeyPath, activeLocation, storeMemory]);

  const addToJourney = (locationId: string) => {
    if (!journeyPath.includes(locationId)) {
      setJourneyPath(prev => [...prev, locationId]);
      const location = LOCATIONS.find(loc => loc.id === locationId);
      if (location) {
        updateEmotion?.(location.resonance as any, 0.8);
        chAtContext?.sendToChAt?.(`Added ${location.name} to your journey`);
      }
    }
  };

  const removeFromJourney = (locationId: string) => {
    setJourneyPath(prev => prev.filter(id => id !== locationId));

    if (activeLocation === locationId && journeyPath.length > 0) {
      setActiveLocation(journeyPath[0]);
    }
  };

  const getCurrentLocation = (): CartaLocation =>
    LOCATIONS.find(loc => loc.id === activeLocation) || LOCATIONS[0];

  const getJourneyLocations = (): CartaLocation[] =>
    journeyPath
      .map(id => LOCATIONS.find(loc => loc.id === id))
      .filter((loc): loc is CartaLocation => Boolean(loc));

  const getTrailGradient = () => {
    const locations = getJourneyLocations();
    if (locations.length < 2) return PHASE_COLORS.calm;

    const resonanceCount: Record<string, number> = {};
    locations.forEach(loc => {
      resonanceCount[loc.resonance] = (resonanceCount[loc.resonance] || 0) + 1;
    });

    const dominantResonance = Object.keys(resonanceCount).reduce((a, b) =>
      resonanceCount[a] > resonanceCount[b] ? a : b
    );

    return PHASE_COLORS[dominantResonance as keyof typeof PHASE_COLORS] || PHASE_COLORS.calm;
  };

  const renderMapPath = () => {
    if (!mapLoaded) return null;

    const locations = getJourneyLocations();
    if (locations.length === 0) return null;

    return (
      <div className="relative h-full">
        <div className="absolute inset-0 bg-blue-100 rounded-xl overflow-hidden">
          <div className="absolute inset-0 opacity-20 bg-[url('/public/images/map-texture.jpg')]" />

          <div className="absolute inset-0">
            {locations.map((loc, index) => {
              const nextLoc = locations[index + 1];
              if (!nextLoc) return null;

              const posX = 20 + index * 20;
              const nextPosX = 20 + (index + 1) * 20;
              const posY = 30 + (index % 2 === 0 ? 10 : -10);
              const nextPosY = 30 + ((index + 1) % 2 === 0 ? 10 : -10);

              return (
                <div key={`path-${index}`} className="absolute">
                  <div
                    className={`absolute h-1 ${getTrailGradient()} rounded-full`}
                    style={{
                      top: `${posY}%`,
                      left: `${posX}%`,
                      width: `${Math.sqrt(
                        Math.pow(nextPosX - posX, 2) + Math.pow(nextPosY - posY, 2)
                      )}%`,
                      transform: `rotate(${Math.atan2(nextPosY - posY, nextPosX - posX)}rad)`,
                      transformOrigin: '0 0',
                    }}
                  />
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  const renderStreetView = () => {
    const location = getCurrentLocation();

    return (
      <div className="relative h-full rounded-xl overflow-hidden">
        <div className="absolute inset-0 bg-gray-200 border-2 border-dashed rounded-xl flex items-center justify-center">
          <div className="text-center">
            <div className="text-lg font-medium mb-2">Street View</div>
            <div className="mb-4">{location.name}</div>
            <a
              href={location.streetView}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Explore in Google Maps
            </a>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="fixed bottom-24 left-6 z-50">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`p-4 rounded-full shadow-lg transition-all ${
          isOpen
            ? 'bg-blue-600 text-white'
            : 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white'
        }`}
        aria-label={isOpen ? 'Close map view' : 'Open map view'}
        aria-expanded={isOpen}
      >
        <div className="flex items-center">
          <span className="text-xl mr-2">🗺️</span>
          <span>CARTA</span>
        </div>
      </button>

      {isOpen && (
        <div className="absolute bottom-full left-0 mb-3 w-[90vw] max-w-md h-[70vh] max-h-[700px] rounded-xl shadow-2xl overflow-hidden flex flex-col">
          <EmotionalCard className="flex-1 flex flex-col p-0">
            {/* Header */}
            <div className="p-4 border-b border-gray-200">
              <div className="flex justify-between items-start">
                <div>
                  <GentleTitle level={2} className="mb-1">
                    Journey Mapseer
                  </GentleTitle>
                  <div className="flex items-center gap-2">
                    <ResonanceIndicator size="small" />
                    <span className="text-sm">Oracle Tone: {oracleTone}</span>
                  </div>
                </div>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1 text-gray-500 hover:text-gray-700"
                  aria-label="Close map view"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            <DogsBodLoader task="MAP_RENDERING" />
            <HealMonitor />
            <CartElleOverlay />
            <CaptainFailSafe />

            {/* View Toggle */}
            <div className="flex border-b border-gray-200">
              <button
                onClick={() => setViewMode('map')}
                className={`flex-1 py-3 text-center ${
                  viewMode === 'map'
                    ? 'bg-blue-100 text-blue-700 font-medium border-b-2 border-blue-500'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                Journey Map
              </button>
              <button
                onClick={() => setViewMode('street')}
                className={`flex-1 py-3 text-center ${
                  viewMode === 'street'
                    ? 'bg-blue-100 text-blue-700 font-medium border-b-2 border-blue-500'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                Street View
              </button>
            </div>

            {/* Main Content */}
            <div className="flex-1 min-h-0">
              <div className="h-full p-4">
                {viewMode === 'map' ? renderMapPath() : renderStreetView()}
              </div>
            </div>

            {/* Location Info */}
            <div className="p-4 border-t border-gray-200">
              <div className="flex items-start gap-4 mb-4">
                <div
                  className={`w-12 h-12 rounded-full ${getCurrentLocation().color} flex items-center justify-center text-white text-xl`}
                >
                  {getCurrentLocation().name.charAt(0)}
                </div>
                <div>
                  <h3 className="font-medium text-lg">{getCurrentLocation().name}</h3>
                  <p className="text-gray-600">{getCurrentLocation().description}</p>
                  <div className="mt-1 text-sm">
                    Resonance:{' '}
                    <span className="capitalize">{getCurrentLocation().resonance}</span>
                  </div>
                </div>
              </div>

              {/* Journey Controls */}
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => {
                    const nextLocations = LOCATIONS.filter(
                      loc => !journeyPath.includes(loc.id)
                    );
                    if (nextLocations.length > 0) {
                      const randomLoc =
                        nextLocations[Math.floor(Math.random() * nextLocations.length)];
                      addToJourney(randomLoc.id);
                    }
                  }}
                  className="py-2 px-4 bg-green-100 border border-green-300 text-green-700 rounded-lg hover:bg-green-200"
                >
                  Add Random Stop
                </button>
                <button
                  onClick={() => removeFromJourney(activeLocation)}
                  disabled={journeyPath.length <= 1}
                  className={`py-2 px-4 rounded-lg ${
                    journeyPath.length <= 1
                      ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                      : 'bg-amber-100 border border-amber-300 text-amber-700 hover:bg-amber-200'
                  }`}
                >
                  Remove Current
                </button>
              </div>
            </div>

            {/* Trail Controls */}
            <div className="p-4 bg-gray-50 border-t border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium mb-1">Emotional Trail Intensity</h3>
                  <div className="text-sm text-gray-600">
                    {Math.round(trailIntensity * 100)}% visibility
                  </div>
                </div>
                <input
                  type="range"
                  min="0.1"
                  max="1"
                  step="0.1"
                  value={trailIntensity}
                  onChange={e => setTrailIntensity(parseFloat(e.target.value))}
                  className="w-32"
                />
              </div>

              <div className="mt-3 flex items-center justify-between text-sm">
                <div className="flex items-center gap-2 text-gray-600">
                  <MissTriv />
                  <span>Say &quot;add location&quot; or &quot;show street view&quot; to navigate</span>
                </div>
                <div className="text-gray-600">
                  {neurodiverseTime(Date.now())}
                </div>
              </div>
            </div>
          </EmotionalCard>
        </div>
      )}
    </div>
  );
};

export default CARTA;
