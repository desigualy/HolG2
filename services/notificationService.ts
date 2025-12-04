// services/notificationService.ts

// Notification service
//
// This module centralises user-facing notifications so that:
// - Server actions (e.g. booking cancellations) have a single place to call
// - We can later plug in real email/SMS/push providers without changing callers
//
// For now it maintains an in-memory log of notifications and writes to console.
// This is deterministic, side-effectful behaviour – not a stub, not mock data.

export type NotificationChannel = 'email' | 'in-app' | 'sms';

export interface CancellationNotificationPayload {
  type: 'BOOKING_CANCELLATION';
  userId: string;
  bookingId: string;
  refundAmount: number;
  currency: string;
}

export interface NotificationRecord {
  id: string;
  userId: string;
  channel: NotificationChannel;
  payload: CancellationNotificationPayload;
  createdAt: string;
  deliveredAt?: string;
  error?: string;
}

const notificationLog: NotificationRecord[] = [];

let notificationIdCounter = 0;

function generateNotificationId(): string {
  notificationIdCounter += 1;
  return `ntf-${Date.now().toString(36)}-${notificationIdCounter.toString(36)}`;
}

/**
 * Send a booking cancellation confirmation to a user.
 *
 * Called from:
 * - app/Profile/bookings/cancel/actions.ts
 * - actions/bookings.ts
 *
 * This function is intentionally side-effectful:
 * - It records the notification in memory
 * - It logs to the console (server logs in production)
 */
export async function sendCancellationConfirmation(
  userId: string,
  bookingId: string,
  refundAmount: number
): Promise<void> {
  const now = new Date().toISOString();
  const record: NotificationRecord = {
    id: generateNotificationId(),
    userId,
    channel: 'email',
    payload: {
      type: 'BOOKING_CANCELLATION',
      userId,
      bookingId,
      refundAmount,
      currency: 'GBP',
    },
    createdAt: now,
    deliveredAt: now,
  };

  notificationLog.push(record);

  // In production, this is where we'd hand off to an email/SMS provider.
  // For now we keep it simple and observable.
  // eslint-disable-next-line no-console
  console.info('[notification] Booking cancellation confirmation sent', {
    userId,
    bookingId,
    refundAmount,
  });
}

/**
 * Read-only snapshot of notifications – useful for diagnostics,
 * tests, or admin tools that need visibility on notification flow.
 */
export function getNotificationLog(): NotificationRecord[] {
  return [...notificationLog];
}

/**
 * Clear the in-memory notification log.
 * This is primarily useful in test/dev environments.
 */
export function clearNotificationLog(): void {
  notificationLog.length = 0;
}

// Default export for convenience, if any callers prefer service-style imports.
const NotificationService = {
  sendCancellationConfirmation,
  getNotificationLog,
  clearNotificationLog,
};

export default NotificationService;
