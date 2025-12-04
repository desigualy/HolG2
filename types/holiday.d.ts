/* HOLIDAY TYPE SYSTEM - Pantheon Ecosystem v1.9 */
/* Licensed under Pantheon Resonance License (PRL) */

/**
 * SAFETY PROTOCOLS
 * 1. Strict destination typing with geo-validation
 * 2. Availability tracking with temporal constraints
 * 3. Pricing integrity with currency enforcement
 * 4. Itinerary resonance scoring
 * 5. Oracle-integrated forecasting
 */

/* ----------------------------
   CORE HOLIDAY ARCHITECTURE
   ---------------------------- */
declare namespace Pantheon {
  /**
   * Travel destination definition
   * @prop {GeoPoint} location - Precise geographic coordinates
   * @prop {DestinationType} type - Classification of destination
   * @prop {SeasonalAvailability} availability - Temporal access constraints
   * @prop {ResonanceScore} resonance - Oracle-assigned resonance score
   */
  interface Destination {
    id: string;
    name: string;
    location: GeoPoint;
    type: DestinationType;
    description: string;
    climate: ClimateProfile;
    culturalProfile: CulturalFactors;
    availability: SeasonalAvailability;
    resonance: ResonanceScore;
    emotionalOverlay?: EmotionalOverlayRef;
    lastUpdated: Date;
  }

  /** Accommodation options */
  interface Accommodation {
    id: string;
    destinationId: string;
    name: string;
    type: AccommodationType;
    amenities: Amenity[];
    accessibility: AccessibilityProfile;
    priceRange: PriceRange;
    bookingWindows: BookingWindow[];
    resonance: ResonanceScore;
  }

  /** Travel activity definition */
  interface Activity {
    id: string;
    destinationId: string;
    name: string;
    type: ActivityType;
    duration: ActivityDuration;
    intensity: ActivityIntensity;
    accessibility: AccessibilityProfile;
    price: ActivityPricing;
    resonance: ResonanceScore;
    emotionalTags: EmotionType[];
  }

  /** Complete holiday package */
  interface HolidayPackage {
    id: string;
    name: string;
    description: string;
    destinations: PackageDestination[];
    accommodations: PackageAccommodation[];
    activities: PackageActivity[];
    price: PackagePricing;
    availability: PackageAvailability;
    resonance: ResonanceScore;
    moodProfile: MoodProfile;
    oracleForecast: OracleForecast;
  }

  /** User itinerary definition */
  interface Itinerary {
    id: string;
    userId: string;
    soulprint: SoulprintRef;
    destinations: ItineraryDestination[];
    accommodations: ItineraryAccommodation[];
    activities: ItineraryActivity[];
    travelSegments: TravelSegment[];
    resonance: ResonanceScore;
    moodAlignment: number; // 0-100% match to user's mood
    oracleApproval: OracleApprovalStatus;
    lastOptimized: Date;
  }

  /* ----------------------------
     SUPPORTING TYPE DEFINITIONS
     ---------------------------- */
  /** Geographic coordinate */
  type GeoPoint = [number, number]; // [longitude, latitude]

  /** Destination classification */
  type DestinationType = 
    | 'beach'
    | 'mountain'
    | 'urban'
    | 'rural'
    | 'historical'
    | 'ecotourism'
    | 'spiritual'
    | 'adventure';

  /** Climate profile */
  interface ClimateProfile {
    temperature: TemperatureRange;
    humidity: number; // 0-100%
    precipitation: PrecipitationProfile;
    seasonalVariation: SeasonalVariation;
  }

  /** Cultural factors */
  interface CulturalFactors {
    language: string;
    cuisineIntensity: number; // 1-10 scale
    culturalComplexity: number; // 1-10 scale
    socialNorms: SocialNorm[];
  }

  /** Social norms */
  interface SocialNorm {
    category: string;
    description: string;
    importance: number; // 1-10 scale
  }

  /** Seasonal availability */
  interface SeasonalAvailability {
    best: Season[];      // Optimal seasons
    possible: Season[];  // Possible but not ideal
    notRecommended: Season[]; // Should be avoided
  }

  /** Resonance score */
  interface ResonanceScore {
    overall: number; // 0-100
    components: {
      seasonal: number;
      cultural: number;
      mood: number;
      accessibility: number;
    };
    lastCalculated: Date;
  }

  /** Emotional overlay reference */
  interface EmotionalOverlayRef {
    overlayId: string;
    intensity: number; // 0-1 scale
    expires: Date;
  }

  /** Accommodation types */
  type AccommodationType = 
    | 'hotel'
    | 'resort'
    | 'villa'
    | 'apartment'
    | 'hostel'
    | 'eco-lodge'
    | 'cruise'
    | 'other';

  /** Amenity definition */
  interface Amenity {
    type: AmenityType;
    description: string;
    availability: 'full' | 'partial' | 'limited';
  }

  /** Accessibility profile */
  interface AccessibilityProfile {
    mobility: number; // 0-100% accessibility
    sensory: SensoryAccessibility;
    cognitive: CognitiveAccessibility;
  }

  /** Price range definition */
  interface PriceRange {
    min: PriceValue;
    max: PriceValue;
    currency: CurrencyCode;
    seasonality: SeasonalPriceAdjustment[];
  }

  /** Booking window */
  interface BookingWindow {
    start: Date;
    end: Date;
    minStay: number; // Days
    maxStay: number; // Days
  }

  /** Activity types */
  type ActivityType = 
    | 'sightseeing'
    | 'adventure'
    | 'culinary'
    | 'cultural'
    | 'wellness'
    | 'shopping'
    | 'nightlife'
    | 'educational';

  /** Activity duration */
  interface ActivityDuration {
    min: number; // Minutes
    max: number; // Minutes
    optimal: number; // Minutes
  }

  /** Activity intensity levels */
  type ActivityIntensity = 
    | 'low'
    | 'moderate'
    | 'high'
    | 'extreme';

  /** Activity pricing model */
  interface ActivityPricing {
    base: PriceValue;
    currency: CurrencyCode;
    includes: string[];
    excludes: string[];
    discounts: Discount[];
  }

  /** Package destination */
  interface PackageDestination {
    destinationId: string;
    duration: number; // Days
    sequence: number;
  }

  /** Package accommodation */
  interface PackageAccommodation {
    accommodationId: string;
    nights: number;
    roomType: string;
  }

  /** Package activity */
  interface PackageActivity {
    activityId: string;
    date: Date;
    participants: number;
  }

  /** Package pricing */
  interface PackagePricing {
    base: PriceValue;
    currency: CurrencyCode;
    inclusions: string[];
    exclusions: string[];
    taxes: TaxBreakdown[];
    cancellationTerms: CancellationPolicy[];
  }

  /** Package availability */
  interface PackageAvailability {
    startDates: Date[];
    capacity: number;
    remaining: number;
  }

  /** Itinerary destination */
  interface ItineraryDestination {
    destinationId: string;
    arrival: Date;
    departure: Date;
    resonanceAdjustments: ResonanceAdjustment[];
  }

  /** Itinerary accommodation */
  interface ItineraryAccommodation {
    accommodationId: string;
    checkIn: Date;
    checkOut: Date;
    confirmation: BookingConfirmation;
  }

  /** Itinerary activity */
  interface ItineraryActivity {
    activityId: string;
    date: Date;
    time: string;
    duration: number; // Minutes
    bookingStatus: BookingStatus;
  }

  /** Travel segment */
  interface TravelSegment {
    from: GeoPoint;
    to: GeoPoint;
    mode: TransportMode;
    departure: Date;
    arrival: Date;
    duration: number; // Minutes
    operator: string;
    confirmation: BookingConfirmation;
  }

  /** Oracle forecast */
  interface OracleForecast {
    resonanceScore: number; // 0-100
    moodAlignment: number; // 0-100%
    seasonalFit: number; // 0-100%
    riskFactors: RiskFactor[];
    recommendation: RecommendationLevel;
    generatedAt: Date;
  }

  /* ----------------------------
     ENUMERATED TYPES
     ---------------------------- */
  type Season = 
    | 'winter'
    | 'spring'
    | 'summer'
    | 'autumn';

  type AmenityType = 
    | 'wifi'
    | 'pool'
    | 'gym'
    | 'spa'
    | 'restaurant'
    | 'bar'
    | 'parking'
    | 'pet-friendly'
    | 'accessible';

  interface SensoryAccessibility {
    visual: number; // 0-100%
    auditory: number; // 0-100%
    tactile: number; // 0-100%
  }

  interface CognitiveAccessibility {
    complexity: number; // 1-10 scale (1=simple)
    predictability: number; // 1-10 scale (10=predictable)
  }

  type CurrencyCode = 
    | 'USD' | 'EUR' | 'GBP' | 'JPY' 
    | 'AUD' | 'CAD' | 'CHF' | 'CNY' 
    | 'SEK' | 'NZD'; // Add more as needed

  interface PriceValue {
    value: number;
    currency: CurrencyCode;
    precision: number; // Decimal places
  }

  interface SeasonalPriceAdjustment {
    season: Season;
    multiplier: number; // e.g., 1.2 for +20%
  }

  interface Discount {
    type: 'early-bird' | 'group' | 'seasonal' | 'loyalty';
    amount: number; // Percentage or fixed value
    description: string;
  }

  interface TaxBreakdown {
    name: string;
    amount: PriceValue;
  }

  interface CancellationPolicy {
    daysBefore: number;
    penalty: PriceValue | number; // Fixed amount or percentage
  }

  type TransportMode = 
    | 'flight'
    | 'train'
    | 'bus'
    | 'ferry'
    | 'car-rental'
    | 'taxi'
    | 'walking';

  type BookingStatus = 
    | 'pending'
    | 'confirmed'
    | 'cancelled'
    | 'completed';

  interface BookingConfirmation {
    reference: string;
    issuedAt: Date;
    status: BookingStatus;
  }

  interface ResonanceAdjustment {
    timestamp: Date;
    agent: 'Oracle' | 'CartElle';
    reason: string;
    adjustment: number; // -10 to +10
  }

  type OracleApprovalStatus = 
    | 'pending'
    | 'approved'
    | 'adjustment-needed'
    | 'resonance-mismatch'
    | 'rejected';

  interface RiskFactor {
    type: 'weather' | 'political' | 'health' | 'crowding';
    severity: 'low' | 'medium' | 'high';
    probability: number; // 0-100%
    mitigation: string;
  }

  type RecommendationLevel = 
    | 'strongly-recommended'
    | 'recommended'
    | 'neutral'
    | 'caution'
    | 'not-recommended';

  type EmotionType = 
    | 'serenity'
    | 'joy'
    | 'anticipation'
    | 'vigilance'
    | 'apprehension'
    | 'admiration';

  interface MoodProfile {
    energy: number;     // 0-100
    positivity: number; // 0-100
    sociability: number;// 0-100
  }

  interface SoulprintRef {
    id: string;
    lastValidated: Date;
  }

  interface TemperatureRange {
    min: number; // Celsius
    max: number; // Celsius
    average: number; // Celsius
  }

  interface PrecipitationProfile {
    annual: number; // mm
    monthly: MonthlyPrecipitation[];
  }

  interface MonthlyPrecipitation {
    month: number; // 1-12
    average: number; // mm
  }

  interface SeasonalVariation {
    temperatureRange: number; // Celsius difference
    precipitationRange: number; // mm difference
  }

  /* ----------------------------
     HOLIDAY EVENT TYPES
     ---------------------------- */
  type HolidayEvent = 
    | DestinationAddedEvent
    | ItineraryCreatedEvent
    | BookingConfirmedEvent
    | ResonanceRecalculationEvent
    | OracleForecastEvent
    | MoodAlignmentEvent;

  /** Destination added to system */
  interface DestinationAddedEvent {
    type: 'destination-added';
    destinationId: string;
    oracleResonance: number;
    timestamp: Date;
  }

  /** Itinerary creation event */
  interface ItineraryCreatedEvent {
    type: 'itinerary-created';
    itineraryId: string;
    userId: string;
    resonanceScore: number;
    moodAlignment: number;
  }

  /** Booking confirmation */
  interface BookingConfirmedEvent {
    type: 'booking-confirmed';
    reference: string;
    items: BookingItem[];
    total: PriceValue;
    timestamp: Date;
  }

  /** Resonance recalculation */
  interface ResonanceRecalculationEvent {
    type: 'resonance-recalculation';
    target: 'destination' | 'accommodation' | 'activity' | 'itinerary';
    targetId: string;
    previousScore: number;
    newScore: number;
    reason: 'seasonal-change' | 'user-feedback' | 'oracle-update';
  }

  /** Oracle forecast generated */
  interface OracleForecastEvent {
    type: 'oracle-forecast';
    forecastId: string;
    forItinerary: string;
    generatedBy: 'Oracle' | 'MsTravElle';
    resonanceScore: number;
    riskFactors: RiskFactor[];
  }

  /** Mood alignment adjustment */
  interface MoodAlignmentEvent {
    type: 'mood-alignment';
    itineraryId: string;
    previousAlignment: number;
    newAlignment: number;
    adjustedBy: 'He@l' | 'MsTravElle';
  }

  /** Booking item */
  interface BookingItem {
    type: 'accommodation' | 'activity' | 'transport';
    id: string;
    name: string;
    quantity: number;
    price: PriceValue;
  }
}

/* ----------------------------
   HOLIDAY CONFIGURATION
   ---------------------------- */
interface HolidayConfig {
  resonanceThresholds: {
    minPackageScore: number; // Minimum resonance for package recommendation
    minItineraryScore: number; // Minimum resonance for itinerary approval
    moodAlignmentThreshold: number; // Minimum mood alignment percentage
  };
  pricing: {
    currency: Pantheon.CurrencyCode;
    precision: number;
    taxProfiles: TaxProfile[];
  };
  oracle: {
    forecastRefresh: number; // Hours between forecast updates
    riskFactorWeights: {
      [factor in Pantheon.RiskFactor['type']]: number;
    };
  };
}

/* ----------------------------
   EXPORTED TYPE REFERENCES
   ---------------------------- */
export type Destination = Pantheon.Destination;
export type Accommodation = Pantheon.Accommodation;
export type Activity = Pantheon.Activity;
export type HolidayPackage = Pantheon.HolidayPackage;
export type Itinerary = Pantheon.Itinerary;
export type GeoPoint = Pantheon.GeoPoint;
export type HolidayEvent = Pantheon.HolidayEvent;
export type HolidayConfig = HolidayConfig;
export type CurrencyCode = Pantheon.CurrencyCode;
export type Season = Pantheon.Season;
export type ResonanceScore = Pantheon.ResonanceScore;
export type OracleForecast = Pantheon.OracleForecast;
export type BookingStatus = Pantheon.BookingStatus;