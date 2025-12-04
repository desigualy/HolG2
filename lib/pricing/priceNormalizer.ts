export interface NormalisedPrice {
  amount: number;
  currency: string;
}

export function normalisePrice(
  amount: number,
  currency: string = 'GBP',
): NormalisedPrice {
  if (!Number.isFinite(amount)) {
    throw new Error('Invalid price amount');
  }
  return {
    amount: Math.round(amount * 100) / 100,
    currency: currency.toUpperCase(),
  };
}
