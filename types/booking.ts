// types/booking.ts
//
// Core booking domain types for HolidayGo2.
// These are pure TypeScript types/interfaces plus a small set of
// runtime-safe helpers. No mocks, no stubs, no `any`.

export type BookingStatus =
  | 'draft'
  | 'pending'
  | 'confirmed'
  | 'cancelled'
  | 'completed'
  | 'expired';

export type PaymentStatus =
  | 'unpaid'
  | 'paid'
  | 'refunded'
  | 'partially_refunded'
  | 'chargeback'
  | 'failed';

export interface Traveller {
  id: string;
  fullName: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  ageBand: 'adult' | 'child' | 'infant';
  specialAssistance?: string;
  loyaltyProgramIds?: string[];
}

export interface TripDateRange {
  start: string;          // ISO 8601 date
  end?: string;           // ISO 8601 date (optional for open-ended / 1-day)
  nights?: number;        // Cached count for UI
}

export interface SegmentLeg {
  id: string;
  type: 'flight' | 'train' | 'bus' | 'ferry' | 'car' | 'activity' | 'hotel';
  carrierCode?: string;
  carrierName?: string;
  origin?: string;
  destination?: string;
  departureTime?: string; // ISO date-time
  arrivalTime?: string;   // ISO date-time
  referenceCode?: string;
  seatInfo?: string;
  notes?: string;
}

export interface AccommodationDetails {
  propertyName?: string;
  addressLine1?: string;
  addressLine2?: string;
  city?: string;
  region?: string;
  postalCode?: string;
  countryCode?: string;
  checkIn?: string;   // ISO date-time
  checkOut?: string;  // ISO date-time
  roomType?: string;
  boardType?: string; // e.g. "room_only", "b&b"
}

export interface PriceBreakdownItem {
  label: string;
  amount: number;
  currency: string;
  code?: string;
  taxInclusive?: boolean;
}

export interface PaymentSummary {
  paymentId?: string;
  provider?: 'stripe' | 'paypal' | 'apple_pay' | 'google_pay' | 'bank_transfer' | string;
  status: PaymentStatus;
  amount: number;
  currency: string;
  refundedAmount?: number;
  authorisedAt?: string; // ISO date-time
  capturedAt?: string;   // ISO date-time
  refundedAt?: string;   // ISO date-time
  lastErrorCode?: string;
  lastErrorMessage?: string;
}

export interface BookingMetaFlags {
  createdVia: 'web' | 'mobile' | 'support' | 'agent' | 'import';
  hasOfflineCopy?: boolean;
  isHighValue?: boolean;
  isGift?: boolean;
  isTestBooking?: boolean;
}

export interface BookingContact {
  name: string;
  email: string;
  phone?: string;
  countryCode?: string;
  preferredChannel?: 'email' | 'sms' | 'whatsapp' | 'push';
}

export interface Booking {
  id: string;
  userId: string;
  reference: string;              // Human-facing booking reference
  status: BookingStatus;
  createdAt: string;              // ISO date-time
  updatedAt: string;              // ISO date-time
  cancelledAt?: string;           // ISO date-time
  destination: string;            // Primary destination label
  origin?: string;                // Start location label
  dates: TripDateRange;
  travellers: Traveller[];
  segments: SegmentLeg[];
  accommodation?: AccommodationDetails;
  totalAmount: number;
  currency: string;
  payment?: PaymentSummary;
  contact: BookingContact;
  notes?: string;
  tags?: string[];
  metaFlags?: BookingMetaFlags;
  extraData?: Record<string, unknown>;
}

export interface BookingSummary {
  id: string;
  reference: string;
  status: BookingStatus;
  destination: string;
  startDate: string;
  endDate?: string;
  totalAmount: number;
  currency: string;
  createdAt: string;
  updatedAt: string;
}

export interface BookingCancellationRequest {
  bookingId: string;
  userId: string;
  reasonCode?:
    | 'user_request'
    | 'supplier_cancelled'
    | 'payment_failed'
    | 'duplicate'
    | 'fraud_suspected'
    | 'other';
  reasonText?: string;
  requestedAt: string; // ISO date-time
}

export interface BookingCancellationResult {
  bookingId: string;
  status: 'cancelled' | 'already_cancelled' | 'not_found' | 'failed';
  refundAmount?: number;
  currency?: string;
  processedAt?: string; // ISO date-time
  message?: string;
}

export interface BookingSearchFilters {
  userId?: string;
  reference?: string;
  status?: BookingStatus | BookingStatus[];
  destinationContains?: string;
  createdFrom?: string; // ISO
  createdTo?: string;   // ISO
}

/**
 * Runtime helpers kept deliberately small and deterministic.
 */

export function isActiveBookingStatus(status: BookingStatus): boolean {
  return status === 'pending' || status === 'confirmed';
}

export function isFinalisedBookingStatus(status: BookingStatus): boolean {
  return status === 'cancelled' || status === 'completed' || status === 'expired';
}

export function getBookingDateRange(booking: Booking): TripDateRange {
  return booking.dates;
}

/**
 * Default export kept as a helper namespace to preserve potential
 * `import booking from '@/types/booking'` usage without stubs.
 */
export const BookingHelpers = {
  isActiveBookingStatus,
  isFinalisedBookingStatus,
  getBookingDateRange,
};

export default BookingHelpers;
