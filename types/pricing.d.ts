export interface PriceData {
  id: string;
  price: number;
  currency: string;
  expiresAt?: number;
  source: string;
  meta?: {
    normalizedAt?: number;
    originalCurrency?: string;
    originalPrice?: number;
  };
}

export interface CacheEntry {
  data: PriceData;
  ttl: number; // Seconds
  createdAt: number;
  expires: number;
  signature: string;
}

export interface CacheConfig {
  ttl?: number;
  allowStale?: boolean;
  emotionalBypass?: boolean;
}

export interface ExchangeRate {
  currency: string;
  rate: number;
  timestamp: number;
}