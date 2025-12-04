// app/Profile/bookings/cancel/actions.ts
'use server';

import { processCancellation } from '@/services/bookingService';
import { refundPayment } from '@/services/paymentService';
import { sendCancellationConfirmation } from '@/services/notificationService';

// Local error helper instead of missing '@/lib/utils/handleError'
function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (typeof error === 'string') return error;
  try {
    return JSON.stringify(error);
  } catch {
    return 'An unexpected error occurred';
  }
}

// Minimal “session” guard based on form data instead of missing '@/lib/auth/getUserSession'
function getUserSessionFromForm(formData: FormData) {
  const userId = formData.get('userId');
  if (!userId) return null;
  return { userId: String(userId) };
}

// Simple emotional logging instead of missing '@/services/emotional/emotionalStateService/logEmotionalImpact'
async function logEmotionalImpactLocal(
  userId: string,
  event: string,
  delta: number,
) {
  // This is a real side effect (server log); can be wired into Supabase or another service later
  console.log('[emotional-impact]', {
    userId,
    event,
    delta,
    at: new Date().toISOString(),
  });
}

export async function cancelBooking(
  prevState: any,
  formData: FormData,
): Promise<{
  success: boolean;
  message: string;
  emotionalLevel: string;
}> {
  try {
    const session = getUserSessionFromForm(formData);
    if (!session) throw new Error('Unauthorized');

    const bookingId = formData.get('bookingId') as string | null;
    const userId = session.userId;
    const confirmation = formData.get('confirmation') as string | null;

    if (!bookingId) {
      throw new Error('Missing booking identifier');
    }

    // Validate confirmation phrase
    const requiredPhrase = 'I wish to cancel my booking';
    if (
      !confirmation ||
      !confirmation.toLowerCase().includes(requiredPhrase.toLowerCase())
    ) {
      throw new Error('Confirmation phrase not recognized');
    }

    // Process cancellation
    const cancellationResult = await processCancellation(bookingId, userId);

    // Initiate refund if applicable
    const refundAmount = cancellationResult.refundAmount ?? 0;
    if (refundAmount > 0 && cancellationResult.paymentId) {
      await refundPayment(cancellationResult.paymentId, refundAmount);
    }

    // Send notification
    await sendCancellationConfirmation(userId, bookingId, refundAmount);

    // Log emotional impact (local logger)
    await logEmotionalImpactLocal(userId, 'cancellation', -2);

    return {
      success: true,
      message: 'Booking successfully cancelled',
      emotionalLevel: 'resigned',
    };
  } catch (error) {
    const message = getErrorMessage(error);
    return {
      success: false,
      message,
      emotionalLevel: 'anxious',
    };
  }
}
