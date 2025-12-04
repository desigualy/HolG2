/**
 * Emotionally-Aware Geolocation Service
 * 
 * Provides neurodiverse-friendly location services with emotional resonance integration
 * Features cognitive load reduction, emotional error handling, and Oracle resonance alignment
 */

import { EmotionalState } from '@/types/emotional';
import { neurodiverseTime } from '@/utils/neurodiverseTime';
import { clamp } from '@/utils/math';
import { v4 as uuidv4 } from 'uuid';

// Local resonance vector type (5D emotional space)
export type ResonanceVector = [number, number, number, number, number];

// Emotional location types
export interface EmotionalLocation {
  id: string;
  coordinates: Coordinates;
  address: LocationAddress;
  emotionalContext: EmotionalContext;
  timestamp: number;
  confidence: number;
  resonanceVector: ResonanceVector;
}

export interface Coordinates {
  latitude: number;
  longitude: number;
  accuracy: number;
  altitude?: number;
  altitudeAccuracy?: number;
  heading?: number;
  speed?: number;
}

export interface LocationAddress {
  city?: string;
  country?: string;
  countryCode?: string;
  district?: string;
  formattedAddress?: string;
  neighbourhood?: string;
  postcode?: string;
  region?: string;
  state?: string;
  street?: string;
}

export interface EmotionalContext {
  calmness: number;
  familiarity: number;
  safety: number;
  accessibility: number;
  resonanceStability: number;
}

export interface GeolocationOptions {
  enableHighAccuracy: boolean;
  timeout: number;
  maximumAge: number;
  emotionalState?: EmotionalState;
  cognitiveLoadThreshold: number;
  maxRetries: number;
}

export interface GeolocationError {
  code: number;
  message: string;
  emotionalImpact: number;
  userMessage: string;
  retryable: boolean;
}

// Emotional error mappings
const EMOTIONAL_ERRORS: Record<number, Omit<GeolocationError, 'code'>> = {
  1: {
    message: 'PERMISSION_DENIED',
    emotionalImpact: 0.8,
    userMessage:
      'Location access is needed to find nearby calming places. You can enable it in your browser settings when you feel ready.',
    retryable: true,
  },
  2: {
    message: 'POSITION_UNAVAILABLE',
    emotionalImpact: 0.5,
    userMessage:
      "We're having trouble finding your location. Let's try again in a moment, or you can tell me where you'd like to go.",
    retryable: true,
  },
  3: {
    message: 'TIMEOUT',
    emotionalImpact: 0.4,
    userMessage:
      "Taking a bit longer to find your location. Let's try again with a bit more patience.",
    retryable: true,
  },
};

// Default neurodiverse-friendly options
const DEFAULT_OPTIONS: GeolocationOptions = {
  enableHighAccuracy: false, // Reduced cognitive load
  timeout: 15000, // 15 seconds - neurodiverse-friendly
  maximumAge: 300000, // 5 minutes - balances freshness and cognitive load
  cognitiveLoadThreshold: 0.7,
  maxRetries: 2,
};

export class GeolocationService {
  private static instance: GeolocationService;
  private emotionalState: EmotionalState | null = null;
  private locationCache = new Map<string, EmotionalLocation>();
  private permissionState: PermissionState = 'prompt';
  private cognitiveLoad: number = 0;
  private resonanceStability: number = 0.9;

  private constructor() {
    this.initializeService();
  }

  public static getInstance(): GeolocationService {
    if (!GeolocationService.instance) {
      GeolocationService.instance = new GeolocationService();
    }
    return GeolocationService.instance;
  }

  /**
   * Initialize service with emotional resonance
   */
  private async initializeService(): Promise<void> {
    try {
      // Check permission state with emotional awareness
      if (navigator.permissions && navigator.permissions.query) {
        const permissionStatus = await navigator.permissions.query({
          name: 'geolocation' as PermissionName,
        });
        this.permissionState = permissionStatus.state;

        permissionStatus.onchange = () => {
          this.permissionState = permissionStatus.state;
          this.updateResonanceStability();
        };
      }

      // Initialize with Oracle resonance if available
      this.updateResonanceStability();
    } catch (error) {
      // Graceful degradation - continue without permissions API
      console.warn('[GeolocationService] Permissions API not available:', error);
    }
  }

  /**
   * Get current position with emotional awareness
   */
  public async getCurrentPosition(
    options: Partial<GeolocationOptions> = {}
  ): Promise<EmotionalLocation> {
    const mergedOptions = { ...DEFAULT_OPTIONS, ...options };

    // Check cognitive load before proceeding
    if (this.cognitiveLoad > mergedOptions.cognitiveLoadThreshold) {
      throw this.createEmotionalError(4, 'COGNITIVE_LOAD_HIGH');
    }

    // Adjust timeout based on emotional state
    const emotionalTimeout = this.calculateEmotionalTimeout(mergedOptions);
    const emotionalOptions = { ...mergedOptions, timeout: emotionalTimeout };

    try {
      const position = await this.getPositionWithRetry(emotionalOptions);
      return this.enrichWithEmotionalContext(position, emotionalOptions);
    } catch (error) {
      throw this.handleGeolocationError(error, emotionalOptions);
    }
  }

  /**
   * Get position with emotional retry logic
   */
  private async getPositionWithRetry(
    options: GeolocationOptions
  ): Promise<GeolocationPosition> {
    for (let attempt = 0; attempt <= options.maxRetries; attempt++) {
      try {
        return await this.getBrowserPosition(options);
      } catch (error) {
        if (attempt === options.maxRetries) {
          throw error;
        }

        // Emotional delay between retries
        const delay = this.calculateRetryDelay(attempt, options);
        await this.emotionallyAwareDelay(delay);

        // Update cognitive load based on retries
        this.cognitiveLoad = clamp(this.cognitiveLoad + 0.1, 0, 1);
      }
    }

    throw new Error('Max retries exceeded');
  }

  /**
   * Get position from browser API
   */
  private getBrowserPosition(
    options: GeolocationOptions
  ): Promise<GeolocationPosition> {
    return new Promise((resolve, reject) => {
      const successHandler = (position: GeolocationPosition) => {
        this.cognitiveLoad = clamp(this.cognitiveLoad - 0.2, 0, 1);
        resolve(position);
      };

      const errorHandler = (error: GeolocationPositionError) => {
        this.cognitiveLoad = clamp(this.cognitiveLoad + 0.3, 0, 1);
        reject(error);
      };

      navigator.geolocation.getCurrentPosition(successHandler, errorHandler, {
        enableHighAccuracy: options.enableHighAccuracy,
        timeout: options.timeout,
        maximumAge: options.maximumAge,
      });
    });
  }

  /**
   * Enrich location data with emotional context
   */
  private async enrichWithEmotionalContext(
    position: GeolocationPosition,
    options: GeolocationOptions
  ): Promise<EmotionalLocation> {
    const { coords } = position;
    const coordinates: Coordinates = {
      latitude: coords.latitude,
      longitude: coords.longitude,
      accuracy: coords.accuracy,
      altitude: coords.altitude ?? undefined,
      altitudeAccuracy: coords.altitudeAccuracy ?? undefined,
      heading: coords.heading ?? undefined,
      speed: coords.speed ?? undefined,
    };

    const address = await this.reverseGeocode(coordinates);
    const emotionalContext = await this.calculateEmotionalContext(
      coordinates,
      address,
      options
    );

    const emotionalLocation: EmotionalLocation = {
      id: uuidv4(),
      coordinates,
      address,
      emotionalContext,
      timestamp: neurodiverseTime(),
      confidence: this.calculateConfidence(
        coords.accuracy,
        emotionalContext
      ),
      resonanceVector: this.generateResonanceVector(emotionalContext),
    };

    // Cache the result
    this.cacheLocation(emotionalLocation);

    return emotionalLocation;
  }

  /**
   * Reverse geocode coordinates to address
   */
  private async reverseGeocode(
    coordinates: Coordinates
  ): Promise<LocationAddress> {
    try {
      // Use OpenCage API or similar service
      const apiKey = process.env.OPENCAGE_API_KEY;
      if (!apiKey) {
        return this.getFallbackAddress();
      }

      const response = await fetch(
        `https://api.opencagedata.com/geocode/v1/json?q=${coordinates.latitude}+${coordinates.longitude}&key=${apiKey}&no_annotations=1&pretty=1`
      );

      if (!response.ok) {
        return this.getFallbackAddress();
      }

      const data = await response.json();
      return this.parseGeocodingResponse(data);
    } catch (error) {
      console.warn('[GeolocationService] Reverse geocoding failed:', error);
      return this.getFallbackAddress();
    }
  }

  /**
   * Calculate emotional context for location
   */
  private async calculateEmotionalContext(
    coordinates: Coordinates,
    address: LocationAddress,
    options: GeolocationOptions
  ): Promise<EmotionalContext> {
    const baseContext: EmotionalContext = {
      calmness: 0.7,
      familiarity: 0.5,
      safety: 0.8,
      accessibility: 0.6,
      resonanceStability: this.resonanceStability,
    };

    // Enhance with emotional state if available
    if (options.emotionalState) {
      baseContext.calmness = options.emotionalState.dimensions.calmness;
      baseContext.resonanceStability = options.emotionalState.stability;
    }

    // Enhance with location-specific factors
    if (address.countryCode) {
      baseContext.safety = await this.assessLocationSafety(
        coordinates,
        address
      );
      baseContext.accessibility = await this.assessLocationAccessibility(
        coordinates,
        address
      );
    }

    return baseContext;
  }

  /**
   * Assess location safety based on available data
   */
  private async assessLocationSafety(
    coordinates: Coordinates,
    address: LocationAddress
  ): Promise<number> {
    // In a real implementation, this would integrate with safety APIs
    // For now, return a baseline with some variation
    const baseSafety = 0.8;

    // Simple heuristic: urban areas slightly less safe than suburban
    if (address.district && !address.neighbourhood) {
      return clamp(baseSafety - 0.1, 0.3, 1);
    }

    return baseSafety;
  }

  /**
   * Assess location accessibility
   */
  private async assessLocationAccessibility(
    coordinates: Coordinates,
    address: LocationAddress
  ): Promise<number> {
    // In a real implementation, this would check for:
    // - Public transportation
    // - Walkability scores
    // - Neurodiverse-friendly venues
    // For now, return a baseline
    return 0.7;
  }

  /**
   * Handle geolocation errors with emotional intelligence
   */
  private handleGeolocationError(
    error: any,
    options: GeolocationOptions
  ): GeolocationError {
    const errorCode = error?.code || 2; // Default to position unavailable

    const baseError = EMOTIONAL_ERRORS[errorCode] || {
      message: 'UNKNOWN_ERROR',
      emotionalImpact: 0.6,
      userMessage:
        "We're having some trouble with location services. Let's take a breath and try again.",
      retryable: true,
    };

    // Adjust emotional impact based on user state
    let emotionalImpact = baseError.emotionalImpact;
    if (options.emotionalState) {
      if (options.emotionalState.dimensions.anxiety > 0.7) {
        emotionalImpact *= 1.2;
      }
      if (options.emotionalState.dimensions.calmness > 0.7) {
        emotionalImpact *= 0.8;
      }
    }

    return {
      code: errorCode,
      ...baseError,
      emotionalImpact: clamp(emotionalImpact, 0.1, 1),
    };
  }

  /**
   * Create emotional error for non-standard cases
   */
  private createEmotionalError(code: number, message: string): GeolocationError {
    return {
      code,
      message,
      emotionalImpact: 0.5,
      userMessage:
        "Let's pause for a moment. The system needs a brief rest.",
      retryable: true,
    };
  }

  /**
   * Calculate timeout based on emotional state
   */
  private calculateEmotionalTimeout(options: GeolocationOptions): number {
    let timeout = options.timeout;

    if (options.emotionalState) {
      // Longer timeout for overwhelmed users
      if (options.emotionalState.dimensions.overwhelm > 0.7) {
        timeout *= 1.5;
      }

      // Shorter timeout for excited users
      if (options.emotionalState.dimensions.excitement > 0.7) {
        timeout *= 0.8;
      }
    }

    return Math.round(timeout);
  }

  /**
   * Calculate retry delay with emotional awareness
   */
  private calculateRetryDelay(
    attempt: number,
    options: GeolocationOptions
  ): number {
    const baseDelay = 1000 * (attempt + 1); // 1s, 2s, 3s...

    if (options.emotionalState) {
      // Longer delays for anxious users
      if (options.emotionalState.dimensions.anxiety > 0.7) {
        return baseDelay * 2;
      }

      // Shorter delays for calm users
      if (options.emotionalState.dimensions.calmness > 0.7) {
        return baseDelay * 0.7;
      }
    }

    return baseDelay;
  }

  /**
   * Emotionally-aware delay function
   */
  private emotionallyAwareDelay(ms: number): Promise<void> {
    return new Promise((resolve) => {
      // Use neurodiverse time for more natural feeling delays
      const adjustedMs = neurodiverseTime() % 2 === 0 ? ms * 1.1 : ms * 0.9;
      setTimeout(resolve, adjustedMs);
    });
  }

  /**
   * Calculate confidence score
   */
  private calculateConfidence(
    accuracy: number,
    context: EmotionalContext
  ): number {
    // Base confidence from GPS accuracy
    let confidence = clamp(1 - accuracy / 1000, 0.1, 0.9);

    // Adjust based on emotional context
    confidence *= context.resonanceStability;
    confidence *= 0.3 + context.calmness * 0.7;

    return clamp(confidence, 0.1, 0.95);
  }

  /**
   * Generate resonance vector for location
   */
  private generateResonanceVector(
    context: EmotionalContext
  ): ResonanceVector {
    return [
      context.calmness,
      context.familiarity,
      context.safety,
      context.accessibility,
      context.resonanceStability,
    ];
  }

  /**
   * Cache location with emotional timestamp
   */
  private cacheLocation(location: EmotionalLocation): void {
    const cacheKey = `${location.coordinates.latitude.toFixed(
      4
    )}_${location.coordinates.longitude.toFixed(4)}`;
    this.locationCache.set(cacheKey, location);

    // Limit cache size for memory management
    if (this.locationCache.size > 50) {
      const firstKey = this.locationCache.keys().next().value;
      if (firstKey !== undefined) {
        this.locationCache.delete(firstKey);
      }
    }
  }

  /**
   * Get fallback address when geocoding fails
   */
  private getFallbackAddress(): LocationAddress {
    return {
      formattedAddress: 'Your current location',
      country: 'Unknown',
      countryCode: 'XX',
    };
  }

  /**
   * Parse geocoding response
   */
  private parseGeocodingResponse(data: any): LocationAddress {
    if (!data.results || data.results.length === 0) {
      return this.getFallbackAddress();
    }

    const result = data.results[0].components;
    return {
      city: result.city,
      country: result.country,
      countryCode: result.country_code?.toUpperCase(),
      district: result.state_district,
      formattedAddress: data.results[0].formatted,
      neighbourhood: result.neighbourhood,
      postcode: result.postcode,
      region: result.region,
      state: result.state,
      street: result.road,
    };
  }

  /**
   * Update resonance stability based on permission state
   */
  private updateResonanceStability(): void {
    switch (this.permissionState) {
      case 'granted':
        this.resonanceStability = 0.95;
        break;
      case 'denied':
        this.resonanceStability = 0.6;
        break;
      case 'prompt':
      default:
        this.resonanceStability = 0.8;
        break;
    }
  }

  /**
   * Set emotional state for service tuning
   */
  public setEmotionalState(state: EmotionalState): void {
    this.emotionalState = state;
    this.updateCognitiveLoad(state);
  }

  /**
   * Update cognitive load based on emotional state
   */
  private updateCognitiveLoad(state: EmotionalState): void {
    // Higher cognitive load for overwhelmed/anxious states
    let load = 0.3; // Base load

    if (state.dimensions.overwhelm > 0.7) {
      load += 0.3;
    }
    if (state.dimensions.anxiety > 0.7) {
      load += 0.2;
    }
    if (state.dimensions.fatigue > 0.7) {
      load += 0.2;
    }

    this.cognitiveLoad = clamp(load, 0.1, 0.9);
  }

  /**
   * Get current cognitive load
   */
  public getCognitiveLoad(): number {
    return this.cognitiveLoad;
  }

  /**
   * Clear cache and reset state
   */
  public clear(): void {
    this.locationCache.clear();
    this.cognitiveLoad = 0.3;
    this.resonanceStability = 0.8;
  }
}

// Export singleton instance
export const geolocationService = GeolocationService.getInstance();
