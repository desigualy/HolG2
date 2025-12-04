// types/payment.ts
//
// Payment domain types:
//
// - Methods (cards, wallets, bank transfer)
// - Intents and captures
// - Refunds
// - Lightweight error/info structures
//
// This complements, but does not duplicate, the PaymentSummary in types/booking.ts
// and the refund log in services/paymentService.ts.

import type { PaymentStatus } from './booking';

export type PaymentProvider =
  | 'stripe'
  | 'paypal'
  | 'adyen'
  | 'checkout'
  | 'worldpay'
  | 'apple_pay'
  | 'google_pay'
  | 'bank_transfer'
  | 'manual'
  | (string & {});

export type CardBrand =
  | 'visa'
  | 'mastercard'
  | 'amex'
  | 'maestro'
  | 'discover'
  | 'jcb'
  | 'unionpay'
  | 'diners'
  | 'unknown';

export type PaymentMethodType =
  | 'card'
  | 'wallet'
  | 'bank_transfer'
  | 'cash'
  | 'voucher'
  | 'other';

export type PaymentIntentStatus =
  | 'requires_payment_method'
  | 'requires_confirmation'
  | 'requires_action'
  | 'processing'
  | 'succeeded'
  | 'cancelled'
  | 'failed';

export interface BillingAddress {
  line1?: string;
  line2?: string;
  city?: string;
  region?: string;
  postalCode?: string;
  countryCode?: string; // ISO-3166 alpha-2
}

export interface PaymentMethodCardDetails {
  brand: CardBrand;
  last4: string;
  expMonth: number;
  expYear: number;
  country?: string;
}

export interface PaymentMethodWalletDetails {
  provider: 'apple_pay' | 'google_pay' | 'paypal' | (string & {});
}

export interface PaymentMethodBankDetails {
  bankName?: string;
  accountLast4?: string;
  country?: string;
}

export interface PaymentMethod {
  id: string;
  type: PaymentMethodType;
  provider?: PaymentProvider;
  createdAt: string; // ISO date-time
  billingDetails?: {
    name?: string;
    email?: string;
    address?: BillingAddress;
  };
  card?: PaymentMethodCardDetails;
  wallet?: PaymentMethodWalletDetails;
  bank?: PaymentMethodBankDetails;
  /**
   * True when this method is reusable (e.g. a saved card).
   */
  reusable?: boolean;
}

/**
 * Amount wrapper used throughout payment-related structures.
 */
export interface MoneyAmount {
  amount: number;
  currency: string;
}

/**
 * Payment intent before capture/confirmation.
 */
export interface PaymentIntent {
  id: string;
  provider: PaymentProvider;
  status: PaymentIntentStatus;
  clientSecret?: string;
  /**
   * Total amount to be captured/charged.
   */
  amount: MoneyAmount;
  /**
   * Optional id linking to a booking or order.
   */
  bookingId?: string;
  userId?: string;
  /**
   * One-time or saved method.
   */
  paymentMethod?: PaymentMethod;
  /**
   * Optional provider-specific metadata.
   */
  providerMeta?: Record<string, unknown>;
  /**
   * Timestamps.
   */
  createdAt: string;   // ISO
  updatedAt: string;   // ISO
  confirmedAt?: string; // ISO
  capturedAt?: string;  // ISO
  cancelledAt?: string; // ISO
}

/**
 * Refund status roughly aligned with services/paymentService.ts.
 */
export type RefundStatus = 'PENDING' | 'SUCCESS' | 'FAILED';

export interface Refund {
  id: string;
  paymentId: string;
  /**
   * Amount refunded, in MoneyAmount form for consistency.
   */
  amount: MoneyAmount;
  status: RefundStatus;
  reason?: string;
  createdAt: string;   // ISO
  processedAt?: string; // ISO
  failureReason?: string;
  providerMeta?: Record<string, unknown>;
}

/**
 * Aggregate payment record used in admin/monitoring layers.
 */
export interface PaymentRecord {
  id: string;
  provider: PaymentProvider;
  status: PaymentStatus;
  amount: MoneyAmount;
  userId?: string;
  bookingId?: string;
  paymentIntentId?: string;
  refundIds?: string[];
  createdAt: string; // ISO
  updatedAt: string; // ISO
}

/**
 * Lightweight error/info surface used for UI and logging.
 */
export interface PaymentError {
  code:
    | 'card_declined'
    | 'insufficient_funds'
    | 'expired_card'
    | 'incorrect_cvc'
    | 'processing_error'
    | 'network_error'
    | 'rate_limited'
    | 'unknown';
  message: string;
  provider?: PaymentProvider;
  providerCode?: string;
  raw?: unknown;
}

/**
 * Result of a payment attempt, used by actions and API routes.
 */
export interface PaymentAttemptResult {
  paymentId?: string;
  bookingId?: string;
  status: PaymentStatus;
  /**
   * Optional client-facing message for UI.
   */
  message?: string;
  /**
   * Optional error details when status is not "paid".
   */
  error?: PaymentError;
}
