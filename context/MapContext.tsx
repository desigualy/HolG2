// context/MapContext.tsx
//
// Controls map rendering state: viewport, markers,
// selected place, emotional overlays, and interaction mode.
// Used by Explore, Results, and Itinerary Map components.

'use client';

import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useMemo,
  type ReactNode,
} from 'react';

export interface ViewportState {
  latitude: number;
  longitude: number;
  zoom: number;
}

export interface MapMarker {
  id: string;
  lat: number;
  lng: number;
  label?: string;
  emotionalSignal?: number; // 0–1 stress/comfort indicator
}

export interface MapContextType {
  viewport: ViewportState;
  setViewport: (v: Partial<ViewportState>) => void;
  markers: MapMarker[];
  addMarker: (m: MapMarker) => void;
  removeMarker: (id: string) => void;
  clearMarkers: () => void;
  selectedMarker: string | null;
  selectMarker: (id: string | null) => void;
}

const defaultViewport: ViewportState = {
  latitude: 51.5074,
  longitude: -0.1278,
  zoom: 9,
};

const MapContext = createContext<MapContextType>({
  viewport: defaultViewport,
  setViewport: () => {},
  markers: [],
  addMarker: () => {},
  removeMarker: () => {},
  clearMarkers: () => {},
  selectedMarker: null,
  selectMarker: () => {},
});

export const MapProvider = ({ children }: { children: ReactNode }) => {
  const [viewport, setViewportState] = useState<ViewportState>(defaultViewport);
  const [markers, setMarkers] = useState<MapMarker[]>([]);
  const [selectedMarker, setSelectedMarker] = useState<string | null>(null);

  const setViewport = useCallback((v: Partial<ViewportState>) => {
    setViewportState((prev) => ({ ...prev, ...v }));
  }, []);

  const addMarker = useCallback((m: MapMarker) => {
    setMarkers((prev) => [...prev, m]);
  }, []);

  const removeMarker = useCallback((id: string) => {
    setMarkers((prev) => prev.filter((m) => m.id !== id));
    setSelectedMarker((prev) => (prev === id ? null : prev));
  }, []);

  const clearMarkers = useCallback(() => {
    setMarkers([]);
    setSelectedMarker(null);
  }, []);

  const selectMarker = useCallback((id: string | null) => {
    setSelectedMarker(id);
  }, []);

  const value = useMemo(
    () => ({
      viewport,
      setViewport,
      markers,
      addMarker,
      removeMarker,
      clearMarkers,
      selectedMarker,
      selectMarker,
    }),
    [viewport, markers, selectedMarker, setViewport, addMarker, removeMarker, clearMarkers, selectMarker]
  );

  return (
    <MapContext.Provider value={value}>
      {children}
    </MapContext.Provider>
  );
};

export const useMap = (): MapContextType => useContext(MapContext);

export default MapProvider;
