export type BookingStatus = 'confirmed' | 'pending' | 'cancelled' | 'completed';

export interface TravelerInfo {
  name: string;
  email: string;
  documentId: string;
  specialRequirements?: string;
}

export interface PaymentInfo {
  method: string;
  amount: number;
  currency: string;
  date: string;
  transactionId: string;
}

export interface FlightDetails {
  airline: string;
  flightNumber: string;
  departureTime: string;
  departureTerminal: string;
  arrivalTime: string;
  arrivalTerminal: string;
}

export interface BookingDates {
  departure: string;
  return: string;
}

export interface Booking {
  id: string;
  destination: string;
  destinationId: string;
  status: BookingStatus;
  bookedAt: string;
  dates: BookingDates;
  duration: number;
  travelers: number;
  travelersInfo: TravelerInfo[];
  totalPrice: number;
  currency: string;
  payment?: PaymentInfo;
  documentsReadyAt?: string;
  flightDetails?: FlightDetails;
}