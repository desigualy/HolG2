// lib/bookings.ts

/**
 * CUT-001: Local Booking type
 * The source module exposes Booking as a value (e.g. a schema),
 * so we define a lightweight type here for caching purposes.
 */
export interface Booking {
  id: string;
  // Allow extra fields without enforcing full schema shape
  [key: string]: any;
}

export const saveBookingDraft = (data: any) => {
  try {
    // Primary: Session storage
    sessionStorage.setItem('booking-draft', JSON.stringify(data));

    // Fallback: Local storage
    localStorage.setItem('booking-draft-fallback', JSON.stringify(data));

    // NOTE (CUT-001):
    // IndexedDB "saveDraft" does not exist on IDBFactory and was removed.
    // Session + localStorage provide a stable, synchronous draft layer.
  } catch (error) {
    console.error('Failed to save booking draft', error);
  }
};

export const loadBookingDraft = () => {
  try {
    // Try session storage first
    const sessionData = sessionStorage.getItem('booking-draft');
    if (sessionData) return JSON.parse(sessionData);

    // Fallback to local storage
    const localData = localStorage.getItem('booking-draft-fallback');
    if (localData) return JSON.parse(localData);

    // NOTE (CUT-001):
    // IndexedDB "loadDraft" does not exist on IDBFactory and was removed.
    // At this point we have no persisted draft to recover.
    return null;
  } catch (error) {
    console.error('Failed to load booking draft', error);
    return null;
  }
};

const BOOKING_CACHE_KEY = 'sanctuary_bookings';

export const cacheBooking = (booking: Booking) => {
  try {
    const bookings = getCachedBookings();
    const existingIndex = bookings.findIndex(b => b.id === booking.id);

    if (existingIndex >= 0) {
      bookings[existingIndex] = booking;
    } else {
      bookings.push(booking);
    }

    localStorage.setItem(BOOKING_CACHE_KEY, JSON.stringify(bookings));
  } catch (error) {
    console.error('Booking cache failed', error);
  }
};

export const getCachedBookings = (): Booking[] => {
  try {
    const cached = localStorage.getItem(BOOKING_CACHE_KEY);
    return cached ? JSON.parse(cached) : [];
  } catch (error) {
    console.error('Booking cache load failed', error);
    return [];
  }
};

export const getBookingDetails = async (
  bookingId: string
): Promise<Booking | null> => {
  try {
    // First try: Network request
    const networkBooking = await fetchFromNetwork(bookingId);
    if (networkBooking) {
      cacheBooking(networkBooking);
      return networkBooking;
    }

    // Fallback: Local cache
    const cachedBookings = getCachedBookings();
    return cachedBookings.find(b => b.id === bookingId) || null;
  } catch (error) {
    console.error('Booking retrieval failed:', error);
    return null;
  }
};

const fetchFromNetwork = async (bookingId: string): Promise<Booking | null> => {
  // Simulated network request
  return null;
};
