// components/Mapseer/CARTA.tsx
'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useDyslexiaFont } from '@/hooks/accessibility/useDyslexiaFont';
import { useEmotionalResonance } from '@/hooks/emotional/useEmotionalResonance';
import useVoiceNav from '@/hooks/accessibility/useVoiceNav';
import { EmotionalCard } from '../ui';
import GentleTitle from '../ui/GentleTitle';
import ResonanceIndicator from '../ui/ResonanceIndicator';
import CartElleOverlay from './CartElleOverlay';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faMapMarkerAlt,
  faRoute,
  faCompass,
  faWaveSquare,
  faHeart,
  faExpand,
  faCompress,
  faLayerGroup,
  faSun,
  faMoon,
  faTimes,
} from '@fortawesome/free-solid-svg-icons';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { generateEmotionalOverlay } from '@/lib/emotional/emotionalOverlays';

// Fix for Leaflet's default icon issue
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
});

interface MapLocation {
  lat: number;
  lng: number;
  name: string;
  description?: string;
  resonance?: number;
  type?: 'anchor' | 'waypoint' | 'destination';
}

interface JourneySegment {
  from: MapLocation;
  to: MapLocation;
  resonance: number;
  emotionalWeight: number;
}

interface CARTAProps {
  initialCenter?: [number, number];
  initialZoom?: number;
  journey?: JourneySegment[];
  anchors?: MapLocation[];
  onLocationSelect?: (location: MapLocation) => void;
  onMapClick?: (latlng: L.LatLng) => void;
  emotionalIntensity?: number; // 1-10 scale
}

const CARTA: React.FC<CARTAProps> = ({
  initialCenter = [51.505, -0.09],
  initialZoom = 13,
  journey = [],
  anchors = [],
  onLocationSelect,
  onMapClick,
  emotionalIntensity = 6,
}) => {
  const { isDyslexic } = useDyslexiaFont();
  const { currentResonance } = useEmotionalResonance();
  const { isVoiceActive, registerCommand, unregisterCommand } = useVoiceNav();
  const mapRef = useRef<L.Map | null>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [overlayIntensity, setOverlayIntensity] = useState(
    emotionalIntensity / 10,
  );
  const [showOverlay, setShowOverlay] = useState(true);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [resonancePulse, setResonancePulse] = useState(false);
  const [activeLocation, setActiveLocation] = useState<MapLocation | null>(
    null,
  );
  const markersRef = useRef<L.Marker[]>([]);
  const polylinesRef = useRef<L.Polyline[]>([]);
  const overlayLayerRef = useRef<L.Layer | null>(null);

  const fontClass = isDyslexic
    ? 'font-opendyslexic leading-relaxed'
    : 'font-sans';

  // Initialize map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: initialCenter,
      zoom: initialZoom,
      zoomControl: false,
      attributionControl: false,
      preferCanvas: true,
      fadeAnimation: true,
      zoomAnimation: true,
    });

    // Add base tile layer
    const baseLayer = L.tileLayer(
      theme === 'dark'
        ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
        : 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
      {
        maxZoom: 18,
        detectRetina: true,
      },
    ).addTo(map);

    // Add emotional overlay if enabled
    if (showOverlay) {
      const overlay = generateEmotionalOverlay(
        currentResonance,
        overlayIntensity,
      );
      overlay.addTo(map);
      overlayLayerRef.current = overlay;
    }

    mapRef.current = map;

    // Add click handler
    map.on('click', (e) => {
      if (onMapClick) onMapClick(e.latlng);
    });

    // Add controls
    L.control
      .zoom({
        position: 'bottomright',
      })
      .addTo(map);

    // Cleanup
    return () => {
      map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [theme, showOverlay]);

  // Update journey visualization
  useEffect(() => {
    if (!mapRef.current) return;

    // Clear existing markers and polylines
    markersRef.current.forEach((marker) => marker.remove());
    markersRef.current = [];
    polylinesRef.current.forEach((polyline) => polyline.remove());
    polylinesRef.current = [];

    // Add anchors and waypoints
    anchors.forEach((anchor) => {
      const icon = L.divIcon({
        className: 'carta-marker',
        html: `
          <div class="relative">
            <div class="w-8 h-8 rounded-full bg-white border-2 flex items-center justify-center" style="border-color: ${getResonanceColor(
              anchor.resonance || currentResonance,
            )}">
              <div class="w-5 h-5 rounded-full" style="background-color: ${getResonanceColor(
                anchor.resonance || currentResonance,
              )}"></div>
            </div>
            <div class="absolute -bottom-1 left-1/2 transform -translate-x-1/2 w-4 h-4 bg-white rotate-45" style="border: 2px solid ${getResonanceColor(
              anchor.resonance || currentResonance,
            )}"></div>
          </div>
        `,
        iconSize: [32, 32],
        iconAnchor: [16, 32],
      });

      const marker = L.marker([anchor.lat, anchor.lng], { icon })
        .addTo(mapRef.current!)
        .bindTooltip(anchor.name, { direction: 'top' });

      marker.on('click', () => {
        if (onLocationSelect) onLocationSelect(anchor);
        setActiveLocation(anchor);
      });

      markersRef.current.push(marker);
    });

    // Add journey paths
    journey.forEach((segment) => {
      const polyline = L.polyline(
        [
          [segment.from.lat, segment.from.lng],
          [segment.to.lat, segment.to.lng],
        ],
        {
          color: getResonanceColor(segment.resonance),
          weight: 3 + segment.emotionalWeight * 5,
          opacity: 0.7,
          smoothFactor: 1,
          lineCap: 'round',
        },
      ).addTo(mapRef.current!);

      polylinesRef.current.push(polyline);
    });

    // Fit map to bounds if we have locations
    if (anchors.length > 0 || journey.length > 0) {
      const points: [number, number][] = [
        ...anchors.map(
          (a) => [a.lat, a.lng] as [number, number],
        ),
        ...journey.flatMap((s) => [
          [s.from.lat, s.from.lng] as [number, number],
          [s.to.lat, s.to.lng] as [number, number],
        ]),
      ];

      if (points.length > 0) {
        const bounds = new L.LatLngBounds(points);
        mapRef.current!.fitBounds(bounds, { padding: [50, 50] });
      }
    }
  }, [journey, anchors, currentResonance]);

  // Update emotional overlay
  useEffect(() => {
    if (!mapRef.current || !overlayLayerRef.current) return;

    // Remove existing overlay
    overlayLayerRef.current.remove();

    // Add new overlay if enabled
    if (showOverlay) {
      const overlay = generateEmotionalOverlay(
        currentResonance,
        overlayIntensity,
      );
      overlay.addTo(mapRef.current);
      overlayLayerRef.current = overlay;
    }
  }, [showOverlay, currentResonance, overlayIntensity]);

  // Register voice commands
  useEffect(() => {
    registerCommand('zoom in', () => {
      mapRef.current?.zoomIn();
    });

    registerCommand('zoom out', () => {
      mapRef.current?.zoomOut();
    });

    registerCommand('toggle overlay', () => {
      setShowOverlay((prev) => !prev);
    });

    registerCommand('fullscreen', () => {
      handleToggleFullscreen();
    });

    registerCommand('resonate', () => {
      handleResonancePulse();
    });

    return () => {
      unregisterCommand('zoom in');
      unregisterCommand('zoom out');
      unregisterCommand('toggle overlay');
      unregisterCommand('fullscreen');
      unregisterCommand('resonate');
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [registerCommand, unregisterCommand, showOverlay]);

  // Handle fullscreen toggle
  const handleToggleFullscreen = () => {
    setIsFullscreen((prev) => !prev);
    // In a real app, you'd use the Fullscreen API here
    setTimeout(() => {
      mapRef.current?.invalidateSize();
    }, 300);
  };

  // Handle resonance pulse (local visual pulse only)
  const handleResonancePulse = () => {
    setResonancePulse(true);
    setTimeout(() => setResonancePulse(false), 1200);
  };

  // Get color based on resonance
  const getResonanceColor = (resonance: number) => {
    const level = Math.max(0, Math.min(1, resonance || 0));
    const hue = Math.round(level * 120); // 0 (red) to 120 (green)
    return `hsl(${hue}, 70%, 50%)`;
  };

  // Get emotional overlay description
  const getEmotionalDescription = () => {
    if (currentResonance < 0.3) return 'Intense areas requiring emotional care';
    if (currentResonance < 0.6)
      return 'Balanced regions with gentle transitions';
    return 'Calming spaces of high resonance';
  };

  return (
    <div
      className={`relative rounded-xl overflow-hidden shadow-xl ${
        isFullscreen ? 'fixed inset-0 z-50' : 'h-[500px]'
      }`}
    >
      {/* Map container */}
      <div
        ref={mapContainerRef}
        className={`w-full ${isFullscreen ? 'h-screen' : 'h-full'}`}
        aria-label="Interactive journey map"
      />

      {/* Controls overlay */}
      <div className="absolute top-4 left-4 z-10 flex flex-col gap-2">
        <button
          onClick={handleToggleFullscreen}
          className="p-2 bg-white/80 backdrop-blur-sm rounded-lg shadow-md hover:bg-white transition-colors"
          aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
        >
          <FontAwesomeIcon icon={isFullscreen ? faCompress : faExpand} />
        </button>

        <button
          onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
          className="p-2 bg-white/80 backdrop-blur-sm rounded-lg shadow-md hover:bg-white transition-colors"
          aria-label={
            theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'
          }
        >
          <FontAwesomeIcon icon={theme === 'light' ? faMoon : faSun} />
        </button>

        <button
          onClick={handleResonancePulse}
          className={`p-2 rounded-lg shadow-md transition-colors ${
            resonancePulse
              ? 'bg-blue-100 border-2 border-blue-300'
              : 'bg-white/80 backdrop-blur-sm hover:bg-white'
          }`}
          aria-label="Pulse with resonance"
        >
          <FontAwesomeIcon
            icon={faWaveSquare}
            className={resonancePulse ? 'text-blue-600' : 'text-gray-700'}
          />
        </button>
      </div>

      {/* Emotional controls */}
      <div className="absolute top-4 right-4 z-10 bg-white/80 backdrop-blur-sm rounded-xl shadow-md p-4 max-w-xs">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center">
            <FontAwesomeIcon
              icon={faLayerGroup}
              className="text-blue-500 mr-2"
            />
            <h3 className={`${fontClass} font-medium`}>Emotional Overlay</h3>
          </div>
          <button
            onClick={() => setShowOverlay((prev) => !prev)}
            className={`relative w-12 h-6 flex items-center rounded-full p-1 transition-colors ${
              showOverlay ? 'bg-blue-500' : 'bg-gray-300'
            }`}
            aria-label={
              showOverlay
                ? 'Disable emotional overlay'
                : 'Enable emotional overlay'
            }
          >
            <div
              className={`bg-white w-4 h-4 rounded-full transition-transform ${
                showOverlay ? 'transform translate-x-6' : ''
              }`}
            />
          </button>
        </div>

        {showOverlay && (
          <div className="mt-2">
            <p className={`text-sm text-gray-600 mb-2 ${fontClass}`}>
              {getEmotionalDescription()}
            </p>

            <div className="flex items-center justify-between mb-1">
              <span className={`text-xs ${fontClass}`}>Low Intensity</span>
              <span className={`text-xs ${fontClass}`}>High Intensity</span>
            </div>

            <input
              type="range"
              min="0.1"
              max="1"
              step="0.1"
              value={overlayIntensity}
              onChange={(e) => setOverlayIntensity(parseFloat(e.target.value))}
              className="w-full"
              aria-label="Adjust emotional overlay intensity"
            />

            <div className="mt-3 flex items-center">
              <ResonanceIndicator size="small" />
              <span className={`ml-2 text-sm ${fontClass}`}>
                Current Resonance: {Math.round(currentResonance * 100)}%
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Location info panel */}
      {activeLocation && (
        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 z-10 bg-white/90 backdrop-blur-sm rounded-xl shadow-lg max-w-md w-full p-4">
          <div className="flex justify-between items-start">
            <div>
              <GentleTitle level={3} className="text-gray-800">
                {activeLocation.name}
              </GentleTitle>
              {activeLocation.description && (
                <p className={`mt-1 text-gray-600 ${fontClass}`}>
                  {activeLocation.description}
                </p>
              )}
            </div>
            <button
              onClick={() => setActiveLocation(null)}
              className="p-1 text-gray-500 hover:text-gray-700"
              aria-label="Close location info"
            >
              <FontAwesomeIcon icon={faTimes} />
            </button>
          </div>

          {activeLocation.resonance !== undefined && (
            <div className="mt-3 flex items-center">
              <div
                className="w-3 h-3 rounded-full mr-2"
                style={{
                  backgroundColor: getResonanceColor(
                    activeLocation.resonance,
                  ),
                }}
              />
              <span className={`text-sm ${fontClass}`}>
                Resonance:{' '}
                {Math.round((activeLocation.resonance || 0) * 100)}%
              </span>
            </div>
          )}

          <div className="mt-4 flex gap-2">
            <button className="px-3 py-1 bg-blue-100 text-blue-800 rounded-lg text-sm">
              <FontAwesomeIcon icon={faCompass} className="mr-1" />
              Directions
            </button>
            <button className="px-3 py-1 bg-green-100 text-green-800 rounded-lg text-sm">
              <FontAwesomeIcon icon={faHeart} className="mr-1" />
              Save
            </button>
          </div>
        </div>
      )}

      {/* Journey info */}
      {journey.length > 0 && !activeLocation && (
        <div className="absolute bottom-4 left-4 z-10 bg-white/90 backdrop-blur-sm rounded-xl shadow-lg p-4">
          <div className="flex items-center mb-2">
            <FontAwesomeIcon icon={faRoute} className="text-blue-500 mr-2" />
            <h3 className={`${fontClass} font-medium`}>Your Journey</h3>
          </div>

          <div className="flex items-center">
            <div className="flex-1">
              <p className={`text-sm ${fontClass}`}>
                {journey.length} segment{journey.length !== 1 ? 's' : ''}
              </p>
              <div className="flex items-center mt-1">
                <div
                  className="w-3 h-3 rounded-full mr-2"
                  style={{
                    backgroundColor: getResonanceColor(
                      journey.reduce(
                        (sum, seg) => sum + seg.resonance,
                        0,
                      ) / journey.length,
                    ),
                  }}
                />
                <span className={`text-xs ${fontClass}`}>
                  Avg. resonance:{' '}
                  {Math.round(
                    (journey.reduce(
                      (sum, seg) => sum + seg.resonance,
                      0,
                    ) /
                      journey.length) *
                      100,
                  )}
                  %
                </span>
              </div>
            </div>
          </div>

          <div className="mt-3 pt-2 border-t border-gray-200">
            <div className="flex gap-2">
              {journey.map((segment, index) => (
                <div
                  key={index}
                  className="w-4 h-4 rounded-full"
                  style={{
                    backgroundColor: getResonanceColor(segment.resonance),
                  }}
                  aria-label={`Segment ${index + 1}: ${
                    segment.from.name
                  } to ${segment.to.name}, Resonance ${Math.round(
                    segment.resonance * 100,
                  )}%`}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Voice command help */}
      {isVoiceActive && (
        <div className="absolute top-20 right-4 z-10 bg-blue-100/90 backdrop-blur-sm rounded-lg shadow-lg px-4 py-2">
          <div className="flex items-center">
            <div className="w-3 h-3 rounded-full bg-green-400 animate-pulse mr-2" />
            <p className={`${fontClass} text-blue-800 text-sm`}>
              Voice active: Say &quot;zoom in&quot;, &quot;zoom out&quot;,
              &quot;toggle overlay&quot;, or &quot;fullscreen&quot;
            </p>
          </div>
        </div>
      )}

      {/* Cart-Elle overlay integration */}
      {showOverlay && <CartElleOverlay />}
    </div>
  );
};

export default CARTA;
