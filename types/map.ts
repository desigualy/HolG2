// types/map.ts
//
// Map + visual geospatial types, used by:
// - destination search results
// - itinerary visualiser
// - Mapplings overlays and clustering

import type { GeoPoint, GeoBounds } from './geo';
import type { ResonantLocation } from './geo';

export type MapProvider = 'leaflet' | 'mapbox' | 'google' | 'none';

export interface MapViewport {
  center: GeoPoint;
  zoom: number;
  bounds?: GeoBounds;
}

/**
 * Single marker on a map, annotated with enough data for UI.
 */
export interface MapMarker {
  id: string;
  position: GeoPoint;
  title?: string;
  subtitle?: string;
  icon?: string;
  selected?: boolean;
  highlighted?: boolean;
  /**
   * Optional link to a domain object (destination, deal, booking, etc.).
   */
  entity?: {
    type: 'destination' | 'deal' | 'booking' | 'poi' | string;
    id: string;
  };
}

/**
 * Cluster of markers for visual aggregation.
 */
export interface MapCluster {
  id: string;
  position: GeoPoint;
  markerIds: string[];
  count: number;
}

/**
 * Path/route overlay (used by itineraries & journeys).
 */
export interface MapPathSegment {
  id: string;
  points: GeoPoint[];
  mode?: 'flight' | 'train' | 'car' | 'walk' | 'other';
  dashed?: boolean;
}

/**
 * Heat / resonance overlay, typically driven by ResonantLocation.
 */
export interface MapResonancePoint {
  id: string;
  position: GeoPoint;
  resonance: ResonantLocation['resonance'];
}

/**
 * Aggregate payload passed to a generic Map component.
 */
export interface MapScene {
  provider: MapProvider;
  viewport: MapViewport;
  markers: MapMarker[];
  clusters?: MapCluster[];
  paths?: MapPathSegment[];
  resonancePoints?: MapResonancePoint[];
}

/**
 * Interaction events emitted from map components back into React state.
 */
export type MapEventType =
  | 'marker_click'
  | 'marker_hover'
  | 'cluster_click'
  | 'viewport_changed';

export interface MapEventBase {
  type: MapEventType;
  timestamp: number;
}

export interface MarkerClickEvent extends MapEventBase {
  type: 'marker_click';
  markerId: string;
}

export interface ClusterClickEvent extends MapEventBase {
  type: 'cluster_click';
  clusterId: string;
}

export interface ViewportChangedEvent extends MapEventBase {
  type: 'viewport_changed';
  viewport: MapViewport;
}

export type MapEvent =
  | MarkerClickEvent
  | ClusterClickEvent
  | ViewportChangedEvent
  | MapEventBase;
