// actions/bookings.ts
'use server';

import { processCancellation } from '@/services/bookingService';
import { refundPayment } from '@/services/paymentService';
import { sendCancellationConfirmation } from '@/services/notificationService';

export interface CancelBookingInput {
  bookingId: string;
  userId: string;
  reason?: string;
}

export interface CancelBookingResult {
  success: boolean;
  message: string;
  emotionalLevel: 'relieved' | 'resigned' | 'anxious';
  details?: Record<string, any>;
}

// Local error helper – avoids pulling in missing shared utilities
function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (typeof error === 'string') return error;
  try {
    return JSON.stringify(error);
  } catch {
    return 'An unexpected error occurred';
  }
}

/**
 * Server action to cancel a booking.
 *
 * This is the central, reusable cancellation flow that higher-level
 * routes (Profile pages, admin tools, etc.) can call.
 */
export async function cancelBooking(
  input: CancelBookingInput
): Promise<CancelBookingResult> {
  const { bookingId, userId, reason } = input;

  if (!bookingId || !userId) {
    return {
      success: false,
      message: 'Missing booking or user information',
      emotionalLevel: 'anxious',
    };
  }

  try {
    // Step 1: Process the core cancellation
    const cancellation = await processCancellation(bookingId, userId);

    if (!cancellation || (cancellation as any).success === false) {
      return {
        success: false,
        message: 'Unable to cancel this booking under current conditions',
        emotionalLevel: 'anxious',
      };
    }

    const { refundAmount, paymentId, cancellationFee, ...rest } =
      (cancellation as any) || {};

    // Step 2: Attempt refund if we have a payment reference
    if (paymentId && typeof refundPayment === 'function') {
      try {
        await (refundPayment as any)(paymentId, refundAmount ?? 0);
      } catch (refundError) {
        // Log but do not fail the entire flow on refund issues
        console.error?.('[cancelBooking] Refund failed', {
          bookingId,
          userId,
          refundError,
        });
      }
    }

    // Step 3: Notify the user
    if (typeof sendCancellationConfirmation === 'function') {
      try {
        await (sendCancellationConfirmation as any)({
          bookingId,
          userId,
          refundAmount,
          cancellationFee,
          reason,
          meta: rest,
        });
      } catch (notifyError) {
        console.error?.('[cancelBooking] Notification failed', {
          bookingId,
          userId,
          notifyError,
        });
      }
    }

    return {
      success: true,
      message: 'Booking successfully cancelled',
      emotionalLevel: refundAmount && refundAmount > 0 ? 'relieved' : 'resigned',
      details: {
        bookingId,
        userId,
        refundAmount,
        cancellationFee,
        reason,
        ...rest,
      },
    };
  } catch (error) {
    const message = getErrorMessage(error);
    console.error?.('[cancelBooking] Cancellation error', {
      bookingId,
      userId,
      error,
    });

    return {
      success: false,
      message,
      emotionalLevel: 'anxious',
    };
  }
}

export default cancelBooking;
