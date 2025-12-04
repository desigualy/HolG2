export interface HistoryPoint {
  date: string;
  price: number;
}

export interface Forecast {
  nextMonth: number;
  next3Months: number;
  next6Months: number;
}

export interface BookingWindow {
  start: string;
  end: string;
  savings: number;
}

export interface Trend {
  id: string;
  destination: string;
  category: string;
  currency: string;
  currentPrice: number;
  bookingVolume: number;
  resonanceScore: number;
  confidence: number;
  history: HistoryPoint[];
  forecast: Forecast;
  bestBookingWindow: BookingWindow;
  insights: string;
  generatedAt: string;
}