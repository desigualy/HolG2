// app/Profile/bookings/cancel/[bookingId]/actions.ts

'use server';

import { cancelBooking as baseCancelBooking } from '../actions';

/**
 * Booking-specific cancellation server action.
 *
 * This module re-exports the canonical cancellation logic from
 * the parent cancel/actions.ts file so that the dynamic [bookingId]
 * route can bind to a scoped action without duplicating behaviour.
 */
export async function cancelBooking(formData: FormData) {
  return baseCancelBooking(formData);
}

export { cancelBooking as default, cancelBooking as bookingCancelAction };
