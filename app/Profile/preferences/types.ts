// types/holiday.ts
// Canonical travel-domain type models for HolidayGo2.com

// Basic scalar/value types

export type ResonanceScore = number; // 0–100 emotional resonance
export type MoodIntensity = 0 | 1 | 2 | 3 | 4 | 5;

// Generic “kind” tag for holiday entities
export type type =
  | 'destination'
  | 'hotel'
  | 'flight'
  | 'activity'
  | 'deal'
  | 'itinerary'
  | 'story'
  | 'blog'
  | string;

// Geo + time primitives

export interface GeoPoint {
  lat: number;
  lng: number;
}

export interface DateRange {
  startDate: string; // ISO 8601
  endDate?: string; // optional open-ended or single-day
}

// Pricing

export type CurrencyCode = 'GBP' | 'EUR' | 'USD' | string;

export interface Price {
  amount: number;
  currency: CurrencyCode;
}

export interface PriceRange {
  min?: Price;
  max?: Price;
}

// Emotional / resonance overlay

export interface MoodProfile {
  primary: string; // e.g. "calm", "adventurous"
  secondary?: string;
  intensity?: MoodIntensity;
  notes?: string;
}

export interface EmotionalOverlay {
  resonanceScore?: ResonanceScore;
  moodProfile?: MoodProfile;
  tags?: string[];
  notes?: string;
}

// Core search params used by search flows

export interface SearchParams {
  query?: string;
  destinationId?: string;
  destinationName?: string;
  country?: string;
  region?: string;
  dates?: DateRange;
  guests?: number;
  rooms?: number;
  budget?: PriceRange;
  tags?: string[];
  sortBy?:
    | 'relevance'
    | 'price-asc'
    | 'price-desc'
    | 'rating-desc'
    | 'distance-asc'
    | string;
  page?: number;
  pageSize?: number;
}

// Archive + content models

export interface ArchiveItem {
  id: string;
  kind: type;
  title: string;
  slug?: string;
  summary?: string;
  createdAt: string;
  updatedAt?: string;
  payload?: unknown;
  tags?: string[];
}

// Blog / editorial content

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  summary: string;
  content: string;
  authorName?: string;
  authorId?: string;
  heroImageUrl?: string;
  publishedAt: string;
  updatedAt?: string;
  tags?: string[];
  emotionalOverlay?: EmotionalOverlay;
}

// Story / BladeBook entries

export interface StorySubmission {
  id: string;
  userId: string;
  title: string;
  summary?: string;
  content: string;
  createdAt: string;
  updatedAt?: string;
  destinationId?: string;
  destinationName?: string;
  images?: string[];
  isFeatured?: boolean;
  emotionalOverlay?: EmotionalOverlay;
}

export interface BladeBookEntry {
  id: string;
  userId: string;
  title: string;
  body: string;
  createdAt: string;
  updatedAt?: string;
  destinationId?: string;
  destinationName?: string;
  country?: string;
  city?: string;
  tags?: string[];
  isPrivate?: boolean;
  isPinned?: boolean;
  emotionalOverlay?: EmotionalOverlay;
}

// Map / destination models

export interface MapLocation {
  id: string;
  name: string;
  country?: string;
  city?: string;
  region?: string;
  coordinates?: GeoPoint;
  imageUrl?: string;
  description?: string;
  tags?: string[];
}

export interface Destination {
  id: string;
  slug?: string;
  name: string;
  country: string;
  city?: string;
  region?: string;
  summary?: string;
  description?: string;
  heroImageUrl?: string;
  gallery?: string[];
  coordinates?: GeoPoint;
  tags?: string[];
  popularityScore?: number;
  emotionalOverlay?: EmotionalOverlay;
}

// Watchlist-specific destination model

export interface WatchlistDestination {
  id: string;
  name: string;
  url: string;
  description?: string;
  tags: string[];
  price?: number;
  addedDate?: string | Date;
  imageUrl?: string;
  country?: string;
  city?: string;
  emotionalOverlay?: EmotionalOverlay;
}

// Deals, trips, itineraries, activities

export interface TravelDeal {
  id: string;
  title: string;
  description?: string;
  destinationId?: string;
  destinationName?: string;
  provider?: string;
  url: string;
  imageUrl?: string;
  price?: number;
  originalPrice?: number;
  expiresAt?: string;
  tags?: string[];
  emotionalOverlay?: EmotionalOverlay;
}

export interface Activity {
  id: string;
  title: string;
  description?: string;
  destinationId?: string;
  destinationName?: string;
  locationName?: string;
  durationText?: string;
  price?: number;
  url?: string;
  imageUrl?: string;
  tags?: string[];
  rating?: number;
  reviewCount?: number;
  emotionalOverlay?: EmotionalOverlay;
}

export interface Accommodation {
  id: string;
  name: string;
  destinationId?: string;
  destinationName?: string;
  address?: string;
  coordinates?: GeoPoint;
  starRating?: number;
  rating?: number;
  reviewCount?: number;
  priceFrom?: number;
  imageUrl?: string;
  amenities?: string[];
  url?: string;
  emotionalOverlay?: EmotionalOverlay;
}

export interface Trip {
  id: string;
  title: string;
  summary?: string;
  description?: string;
  primaryDestinationId?: string;
  destinationIds?: string[];
  durationDays?: number;
  priceFrom?: number;
  url?: string;
  tags?: string[];
  emotionalOverlay?: EmotionalOverlay;
}

export interface Itinerary {
  id: string;
  title: string;
  summary?: string;
  description?: string;
  ownerUserId?: string;
  destinationIds?: string[];
  totalDays?: number;
  totalPriceEstimate?: number;
  isPublic?: boolean;
  createdAt: string;
  updatedAt?: string;
  tags?: string[];
  emotionalOverlay?: EmotionalOverlay;
}

export interface HolidayEvent {
  id: string;
  name: string;
  description?: string;
  destinationId?: string;
  destinationName?: string;
  locationName?: string;
  startDate: string;
  endDate?: string;
  url?: string;
  imageUrl?: string;
  tags?: string[];
  emotionalOverlay?: EmotionalOverlay;
}

// Search params focused on hotels / stays

export interface HotelSearchParams extends SearchParams {
  starRatingMin?: number;
  starRatingMax?: number;
  minGuestRating?: number;
  amenities?: string[];
}

// Hotel / search result projections

export interface HotelResult {
  id: string;
  name: string;
  destinationId?: string;
  destinationName?: string;
  address?: string;
  coordinates?: GeoPoint;
  starRating?: number;
  rating?: number;
  reviewCount?: number;
  priceFrom?: number;
  imageUrl?: string;
  thumbnailUrl?: string;
  amenities?: string[];
  url: string;
  emotionalOverlay?: EmotionalOverlay;
}

// High-level “travel destination” model used by search pages

export interface TravelDestination extends Destination {
  averagePrice?: number;
  hotelCount?: number;
  activityCount?: number;
  bestSeason?: string;
}

// Canonical package model for curated “sanctuary” bundles

export interface Package {
  id: string;
  destination: string;
  description: string;
  imageUrl?: string;
  heroImageUrl?: string;
  itinerary: {
    title: string;
    description?: string;
  }[];
  inclusions: string[];
  price: Price;
  tags?: string[];
  emotionalOverlay?: EmotionalOverlay;
}

// Convenience re-exports to match legacy naming

export type GeoPointType = GeoPoint;
export type PriceType = Price;
export type MoodProfileType = MoodProfile;
export type TravelDealType = TravelDeal;
export type TravelDestinationType = TravelDestination;
export type HotelResultType = HotelResult;
export type DestinationType = Destination;
export type AccommodationType = Accommodation;
export type ActivityType = Activity;
export type ItineraryType = Itinerary;
export type HolidayEventType = HolidayEvent;
export type WatchlistDestinationType = WatchlistDestination;
